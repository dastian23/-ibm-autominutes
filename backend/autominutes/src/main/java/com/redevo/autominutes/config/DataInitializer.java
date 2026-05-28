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
        upsertActionType("Tasks", "Extract every action item discussed in the meeting. For each, respond with a <task> block containing:\n  <description> \u2014 what needs to be done, in one sentence drawn directly from the transcript\n  <assignee> \u2014 the exact name of the person responsible AS WRITTEN IN THE TRANSCRIPT (omit the tag entirely if no one was named)\n  <status> \u2014 TODO, IN_PROGRESS, or DONE based on whether the work appears started/done in the transcript (default to TODO)\nWrap all tasks in <result>...</result>. If no action items were discussed, respond with empty <result></result>.\n\nFormat only, do not invent assignees or descriptions:\n<result>\n  <task>\n    <description>[real description from transcript]</description>\n    <assignee>[real name from transcript]</assignee>\n    <status>TODO</status>\n  </task>\n</result>");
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
