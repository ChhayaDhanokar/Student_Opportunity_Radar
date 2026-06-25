package com.platform.opportunity;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class OpportunityPlatformApplication {

    public static void main(String[] args) {
        SpringApplication.run(OpportunityPlatformApplication.class, args);
    }
}
