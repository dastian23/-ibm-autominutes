package com.redevo.autominutes.config;

import com.redevo.autominutes.model.ActionType;
import com.redevo.autominutes.model.User;
import com.redevo.autominutes.repository.ActionTypeRepository;
import com.redevo.autominutes.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ActionTypeRepository actionTypeRepository;

    public DataInitializer(UserRepository userRepository, ActionTypeRepository actionTypeRepository) {
        this.userRepository = userRepository;
        this.actionTypeRepository = actionTypeRepository;
    }

    @Override
    public void run(String... args) {
        seedUsers();
        seedActionTypes();
    }

    private void seedUsers() {
        if (userRepository.count() > 0) return;

        User user = new User();
        user.setName("Admin");
        user.setEmail("admin@autominutes.com");
        user.setPassword("admin123");
        user.setIsAdmin(true);
        user.setStatus("ACTIVE");
        userRepository.save(user);
    }

    private void seedActionTypes() {
        if (actionTypeRepository.count() > 0) return;

        List<ActionType> types = List.of(
                new ActionType(null, "Summary", "Summarise the meeting in 3-5 bullet points.", LocalDateTime.now(ZoneOffset.UTC)),
                new ActionType(null, "Action Items", "List all action items mentioned in the meeting, with the responsible person and deadline if mentioned.", LocalDateTime.now(ZoneOffset.UTC)),
                new ActionType(null, "Decisions", "List all decisions that were made during the meeting.", LocalDateTime.now(ZoneOffset.UTC)),
                new ActionType(null, "Super-summarize", "Provide an ultra-brief summary of the meeting in at most 50 characters. Output only the summary text with no labels, prefixes, or additional formatting.", LocalDateTime.now(ZoneOffset.UTC))
        );
        actionTypeRepository.saveAll(types);
    }
}
