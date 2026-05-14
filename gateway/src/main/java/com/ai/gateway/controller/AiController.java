package com.ai.gateway.controller;

import com.ai.gateway.service.QwenService;
import com.ai.gateway.service.DeepSeekService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    @Autowired
    private QwenService qwenService;

    @Autowired
    private DeepSeekService deepSeekService;

    @PostMapping("/generate")
    public Map<String, Object> generate(@RequestBody Map<String, String> request) {
        String taskType = request.get("taskType");
        String prompt = request.get("prompt");
        String content;

        if ("content".equals(taskType)) {
            content = qwenService.generateContent(prompt);
        } else if ("code".equals(taskType)) {
            content = deepSeekService.generateCode(prompt);
        } else {
            content = "Unknown task type";
        }

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("model", taskType.equals("content") ? "qwen2.5:7b" : "deepseek-coder:6.7b");
        response.put("content", content);

        return response;
    }
}