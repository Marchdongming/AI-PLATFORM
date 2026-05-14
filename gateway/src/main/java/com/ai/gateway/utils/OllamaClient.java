package com.ai.gateway.utils;

import org.apache.hc.client5.http.classic.methods.HttpPost;
import org.apache.hc.client5.http.impl.classic.CloseableHttpClient;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.core5.http.io.entity.StringEntity;
import org.apache.hc.core5.http.ContentType;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;

import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

public class OllamaClient {

    private static final String BASE_URL = "http://127.0.0.1:11434/api/generate";
    
    private static final CloseableHttpClient HTTP_CLIENT = HttpClients.createDefault();
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    private OllamaClient() {
    }

    public static String generate(String model, String prompt) {
        HttpPost post = new HttpPost(BASE_URL);

        try {
            ObjectNode jsonBody = OBJECT_MAPPER.createObjectNode();
            jsonBody.put("model", model);
            jsonBody.put("prompt", prompt);
            
            post.setEntity(new StringEntity(OBJECT_MAPPER.writeValueAsString(jsonBody), ContentType.APPLICATION_JSON));

            try (var response = HTTP_CLIENT.execute(post)) {
                JsonNode root = OBJECT_MAPPER.readTree(response.getEntity().getContent());

                System.out.println("Ollama 返回 JSON: " + root.toPrettyString());

                if (root.has("output") && root.get("output").isArray() && root.get("output").size() > 0) {
                    JsonNode firstOutput = root.get("output").get(0);
                    if (firstOutput.has("content")) {
                        return firstOutput.get("content").asText();
                    }
                }

                if (root.has("content")) {
                    return root.get("content").asText();
                }

                if (root.has("response")) {
                    return root.get("response").asText();
                }

                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                        "Ollama 返回 JSON 格式不正确: " + root.toString());
            }

        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            e.printStackTrace();
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "调用 Ollama 出错: " + e.getMessage());
        }
    }
}