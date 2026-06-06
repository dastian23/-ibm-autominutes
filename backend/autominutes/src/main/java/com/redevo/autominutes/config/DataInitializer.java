package com.redevo.autominutes.config;

import com.redevo.autominutes.model.ActionType;
import com.redevo.autominutes.model.User;
import com.redevo.autominutes.repository.ActionTypeRepository;
import com.redevo.autominutes.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ActionTypeRepository actionTypeRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           ActionTypeRepository actionTypeRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.actionTypeRepository = actionTypeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUsers();
        seedActionTypes();
    }

    private void seedUsers() {
        upsertUser("Admin", "admin@autominutes.com", "admin123", true);
        upsertUser("Bogdan", "bogdan@autominutes.com", "user123", false);
        upsertUser("Cristina", "cristina@autominutes.com", "user123", false);
        upsertUser("David", "david@autominutes.com", "user123", false);
        upsertUser("Elena", "elena@autominutes.com", "user123", false);
        upsertUser("Andrei", "andrei@autominutes.com", "user123", false);
    }

    private void upsertUser(String name, String email, String password, boolean isAdmin) {
        List<User> existing = userRepository.findByEmail(email);
        if (!existing.isEmpty()) {
            User u = existing.get(0);
            u.setName(name);
            u.setPassword(passwordEncoder.encode(password));
            u.setIsAdmin(isAdmin);
            u.setStatus("ACTIVE");
            userRepository.save(u);
            return;
        }
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setIsAdmin(isAdmin);
        user.setStatus("ACTIVE");
        userRepository.save(user);
    }

    private void seedActionTypes() {
        upsertActionType("Summary", "Summarise the meeting in 3 to 5 short bullet points capturing the main discussion topics, key context, and outcomes. Put all bullets inside a single <summary> tag, one per line, each starting with \"- \".\nWrap everything in <result>...</result>.\n\nExample output:\n<result>\n  <summary>\n- Team aligned on launching passwordless login before basic onboarding\n- Beta access must be ready by next Wednesday\n- Backend token refresh flow is complete, rate limiting still pending\n- Marketing requested a weekly progress update going forward\n  </summary>\n</result>");
        upsertActionType("Action Items", "List all action items mentioned in the meeting. For each action item include: responsible person, description of the task, and deadline if mentioned. Use a bullet-point format.");
        upsertActionType("Decisions", "Extract every decision or agreement made during the meeting, even if implicit. For each, respond with a <decision> block containing <topic>, <outcome>, and <reason> if mentioned. Wrap all in <result>...</result>. If genuinely no decisions, respond with <result></result>.");
        upsertActionType("Super-summarize", "Provide an ultra-brief summary of the meeting in at most 50 characters. Output only the summary text with no labels, prefixes, or additional formatting.");
        upsertActionType("Tasks", "Extract all action items from the meeting transcript below. The transcript may be in any language \u2014 extract the tasks regardless of language.\n\nFor each action item, create a <task> block with these fields (use EXACT lowercase tag names):\n  <description> \u2014 what needs to be done, one short sentence\n  <assignee> \u2014 the person responsible, exactly as written in the transcript. EVERY task MUST have an <assignee> tag. Only omit if absolutely NO person is mentioned in connection with the task.\n  <status> \u2014 one of: TODO, IN_PROGRESS, DONE (default to TODO)\n\nWrap all <task> blocks inside <result>...</result>.\n\nCRITICAL RULES:\n- Output ONLY valid XML. No markdown, no backticks, no explanations, no extra text.\n- Use EXACTLY these lowercase tags: <result>, <task>, <description>, <assignee>, <status>\n- Do NOT invent assignees \u2014 only use names explicitly tied to the action item in the transcript\n- In a meeting, most action items DO have a responsible person. If someone says \"I will handle X\", \"Can you do X\", or \"X needs to do Y\", that person is the assignee.\n- If no action items were discussed, output exactly: <result></result>\n\nExample:\n<result>\n  <task>\n    <description>Refactor the authentication module to support OAuth2</description>\n    <assignee>Alex</assignee>\n    <status>TODO</status>\n  </task>\n  <task>\n    <description>Add input validation for the registration form</description>\n    <assignee>Jordan</assignee>\n    <status>IN_PROGRESS</status>\n  </task>\n  <task>\n    <description>Write API documentation for the new endpoints</description>\n    <assignee>Maria</assignee>\n    <status>TODO</status>\n  </task>\n</result>");
        upsertActionType("Extract Roles", "Extract each person's name and role from the meeting transcript. Look for the pattern \"Name (Role)\" at the beginning of lines where someone speaks. Include EVERY person who speaks in the meeting, even if their role is not explicitly stated.\n\nOutput ONLY valid XML with EXACTLY these lowercase tags: <result>, <person>, <name>, <role>.\n\nIf a role is not clear from context, use \"Participant\" as the default role.\n\nExample:\n<result>\n  <person>\n    <name>Alex</name>\n    <role>Tech Lead</role>\n  </person>\n  <person>\n    <name>Jordan</name>\n    <role>Frontend Developer</role>\n  </person>\n  <person>\n    <name>Maria</name>\n    <role>Participant</role>\n  </person>\n</result>\n\nCRITICAL: Output ONLY valid XML. No markdown, no backticks, no explanations. If absolutely no speakers are found, output exactly: <result></result>.");
    }

    private void upsertActionType(String name, String prompt) {
        List<ActionType> existing = actionTypeRepository.findByName(name);
        if (!existing.isEmpty()) {
            ActionType at = existing.get(0);
            at.setPrompt(prompt);
            actionTypeRepository.save(at);
            return;
        }
        ActionType type = new ActionType(null, name, prompt, LocalDateTime.now(ZoneOffset.UTC));
        actionTypeRepository.save(type);
    }
}
