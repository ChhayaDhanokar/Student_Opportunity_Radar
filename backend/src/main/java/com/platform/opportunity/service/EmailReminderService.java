package com.platform.opportunity.service;

import com.platform.opportunity.entity.Application;
import com.platform.opportunity.entity.Bookmark;
import com.platform.opportunity.entity.Opportunity;
import com.platform.opportunity.entity.User;
import com.platform.opportunity.repository.ApplicationRepository;
import com.platform.opportunity.repository.BookmarkRepository;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class EmailReminderService {

    private final BookmarkRepository bookmarkRepository;
    private final ApplicationRepository applicationRepository;
    private final JavaMailSender mailSender;

    public EmailReminderService(BookmarkRepository bookmarkRepository,
                                ApplicationRepository applicationRepository,
                                JavaMailSender mailSender) {
        this.bookmarkRepository = bookmarkRepository;
        this.applicationRepository = applicationRepository;
        this.mailSender = mailSender;
    }

    /**
     * Executes daily at 8:00 AM to check upcoming deadlines (within 48 hours).
     * For development/test, we also support manual execution or initial logs.
     */
    @Scheduled(cron = "0 0 8 * * ?") // Daily at 8:00 AM
    public void checkDeadlinesAndSendReminders() {
        System.out.println("Executing Deadline Reminder Check Job at: " + LocalDateTime.now());
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime threshold = now.plus(48, ChronoUnit.HOURS);

        // Keep track of notified users to prevent spamming
        Set<String> notifiedUserKeys = new HashSet<>();

        // Check Bookmarks
        List<Bookmark> allBookmarks = bookmarkRepository.findAll();
        for (Bookmark bookmark : allBookmarks) {
            Opportunity opp = bookmark.getOpportunity();
            User user = bookmark.getUser();
            if (opp.getDeadline().isAfter(now) && opp.getDeadline().isBefore(threshold)) {
                String key = user.getEmail() + "_" + opp.getId();
                if (!notifiedUserKeys.contains(key)) {
                    sendReminderEmail(user, opp, "Saved Bookmark");
                    notifiedUserKeys.add(key);
                }
            }
        }

        // Check Applications
        List<Application> allApps = applicationRepository.findAll();
        for (Application app : allApps) {
            Opportunity opp = app.getOpportunity();
            User user = app.getUser();
            // Remind only if not already completed/submitted
            if (app.getStatus().equalsIgnoreCase("Not Applied") && opp.getDeadline().isAfter(now) && opp.getDeadline().isBefore(threshold)) {
                String key = user.getEmail() + "_" + opp.getId();
                if (!notifiedUserKeys.contains(key)) {
                    sendReminderEmail(user, opp, "In-Progress Application Tracker");
                    notifiedUserKeys.add(key);
                }
            }
        }
    }

    private void sendReminderEmail(User user, Opportunity opp, String source) {
        String subject = "Urgent: Opportunity Deadline Approaching - " + opp.getTitle();
        String text = String.format(
                "Hello %s,\n\n" +
                "This is a automated notification reminder from the Student Opportunity Intelligence Platform.\n\n" +
                "The opportunity '%s' at '%s' is closing soon!\n" +
                "Source List: %s\n" +
                "Closing Date/Time: %s\n" +
                "Link to Apply: %s\n\n" +
                "Please submit your application before the closing time.\n\n" +
                "Best regards,\n" +
                "Student Opportunity Intelligence Team",
                user.getName(), opp.getTitle(), opp.getCompany(), source, opp.getDeadline().toString(), opp.getLink()
        );

        System.out.println("Sending Email Alert to: " + user.getEmail() + "\nSubject: " + subject + "\nBody preview: " + text.substring(0, Math.min(100, text.length())) + "...");

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject(subject);
            message.setText(text);
            mailSender.send(message);
            System.out.println("Email sent successfully to " + user.getEmail());
        } catch (Exception e) {
            System.err.println("Email sending failed (likely mock environment). Log output acts as fallback. Error: " + e.getMessage());
        }
    }
}
