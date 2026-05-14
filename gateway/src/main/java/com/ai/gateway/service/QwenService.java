package com.ai.gateway.service;

import com.ai.gateway.utils.OllamaClient;
import org.springframework.stereotype.Service;

@Service
public class QwenService {

    private final String MODEL = "qwen2.5:7b";

    public String generateContent(String prompt) {
        try {
            return OllamaClient.generate(MODEL, prompt);
        } catch (Exception e) {
            e.printStackTrace();
            return "Error generating content: " + e.getMessage();
        }
    }
}