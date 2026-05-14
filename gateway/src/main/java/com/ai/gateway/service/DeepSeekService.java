package com.ai.gateway.service;

import com.ai.gateway.utils.OllamaClient;
import org.springframework.stereotype.Service;

@Service
public class DeepSeekService {

    private final String MODEL = "deepseek-coder:6.7b";

    public String generateCode(String prompt) {
        try {
            return OllamaClient.generate(MODEL, prompt);
        } catch (Exception e) {
            e.printStackTrace();
            return "Error generating code: " + e.getMessage();
        }
    }
}