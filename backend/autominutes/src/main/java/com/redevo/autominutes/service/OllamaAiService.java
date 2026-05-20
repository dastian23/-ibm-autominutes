package com.redevo.autominutes.service;

import com.redevo.autominutes.model.ActionResult;
import com.redevo.autominutes.model.BaseActionType;
import com.redevo.autominutes.model.Meeting;
import com.redevo.autominutes.repository.ActionResultRepository;
import com.redevo.autominutes.repository.MeetingRepository;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@ConditionalOnProperty(name = "USE_MOCK_AI", havingValue = "false", matchIfMissing = true)
public class OllamaAiService implements AiService {

    static private final String systemText="""
            You are an AI assistant. Your purpose is to analyse meeting transcripts based on action items.
            You shall only do what the action item tells you to, nothing more or less, no intro or outro.
            For each action provided, you will respond with the result in and ONLY in the following XML format:
            <action id="{id}">
            {result}
            </action>
            Do NOT use any other tags. Do NOT add anything outside the action tags.
    """;

    private final ChatModel chatModel;
    private final ActionResultRepository actionResultRepository;
    private final MeetingRepository meetingRepository;

    public OllamaAiService(ChatModel chatModel, ActionResultRepository actionResultRepository, MeetingRepository meetingRepository){
        this.chatModel=chatModel;
        this.actionResultRepository=actionResultRepository;
        this.meetingRepository = meetingRepository;
    }

    @Override
    public void summariseMeeting(Long meetingId) {
        Meeting meeting = meetingRepository.findMeetingById(meetingId);

        //Getting the Action Items of the meeting
        List<ActionResult> actionResults = actionResultRepository.findByMeetingId(meetingId);

        //ToDo
        //Getting the Action Types of the Action Items
        List<BaseActionType> actions = actionResults.stream().map(ar -> (BaseActionType) ar.getActionType()).toList();
        //Appending the Custom Action Types of the Action Items
        //actions.addAll(actionResultRepository.findByMeetingId(meetingId).forEach())

        //Initiate the prompt
        Prompt prompt = buildPrompt(meeting.getTranscript(),actions);
        //Call the model and get the response as XML
        ChatResponse response = chatModel.call(prompt);

        String responseText = response.getResult().getOutput().getText();
        System.out.println(responseText);
        //Parse the result and save it in the database
        parseAndSave(responseText,actionResults);


    }


    private Prompt buildPrompt(String transcript, List<BaseActionType> actions)
    {
        String actionList = actions.stream()
                .map(a -> "- id=" + a.getId() + ": " + a.getPrompt())
                .collect(Collectors.joining("\n"));
        String userText= """
                Transcript:
                """
                +
                transcript
                + """
                
                Actions:
                """
                +
                actionList;
        return new Prompt(List.of(new SystemMessage(systemText),new UserMessage(userText)));
    }

    private void parseAndSave(String responseText, List<ActionResult> actionResults) {
        Pattern pattern = Pattern.compile("<action id=\"(\\d+)\">(.*?)</action>", Pattern.DOTALL);
        Matcher matcher = pattern.matcher(responseText);

        while (matcher.find()) {
            Long id = Long.parseLong(matcher.group(1));
            String result = matcher.group(2).trim();

            actionResults.stream()
                    .filter(ar -> ar.getId().equals(id))
                    .findFirst()
                    .ifPresent(ar -> {
                        ar.setResult(result);
                        actionResultRepository.save(ar);
                    });
        }
    }
}