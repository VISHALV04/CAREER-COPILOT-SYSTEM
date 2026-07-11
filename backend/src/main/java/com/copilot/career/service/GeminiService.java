package com.copilot.career.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.copilot.career.exception.GeminiApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {
    private static final Logger logger = LoggerFactory.getLogger(GeminiService.class);

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    /**
     * Sends a prompt to the Gemini API and expects a JSON response.
     * Uses fallback mocks if the API key is not configured or in case of errors.
     */
    public String generateJSON(String prompt, String fallbackType) {
        if (apiKey == null || apiKey.trim().isEmpty() || apiKey.equals("${GEMINI_API_KEY}")) {
            logger.warn("Gemini API key is not configured. Using mock fallback for: {}", fallbackType);
            return getMockFallback(fallbackType, prompt);
        }

        try {
            String url = apiUrl + "?key=" + apiKey;

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            // Construct payload
            Map<String, Object> textPart = new HashMap<>();
            textPart.put("text", prompt);

            List<Map<String, Object>> parts = new ArrayList<>();
            parts.add(textPart);

            Map<String, Object> contentNode = new HashMap<>();
            contentNode.put("parts", parts);

            List<Map<String, Object>> contentsList = new ArrayList<>();
            contentsList.add(contentNode);

            Map<String, Object> generationConfig = new HashMap<>();
            generationConfig.put("responseMimeType", "application/json");

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("contents", contentsList);
            requestBody.put("generationConfig", generationConfig);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            logger.info("Sending request to Gemini API...");
            String rawResponse = restTemplate.postForObject(url, entity, String.class);

            JsonNode root = objectMapper.readTree(rawResponse);
            JsonNode candidate = root.path("candidates").get(0);
            if (candidate != null) {
                JsonNode content = candidate.path("content");
                JsonNode part = content.path("parts").get(0);
                if (part != null) {
                    String jsonOutput = part.path("text").asText();
                    logger.info("Successfully received JSON response from Gemini API.");
                    return jsonOutput;
                }
            }
            throw new GeminiApiException("Empty or invalid structure in Gemini response");
        } catch (Exception e) {
            logger.error("Error communicating with Gemini API: {}. Falling back to mock data.", e.getMessage());
            return getMockFallback(fallbackType, prompt);
        }
    }

    private String getMockFallback(String type, String prompt) {
        switch (type.toLowerCase()) {
            case "interview_questions_java":
                return "[\n" +
                        "  \"Explain the Memory Model in Java and the difference between Stack and Heap memory.\",\n" +
                        "  \"What is the difference between fail-fast and fail-safe iterators in Java? Provide examples.\",\n" +
                        "  \"How does the ConcurrentHashMap achieve concurrency and thread-safety in Java 8+?\",\n" +
                        "  \"Explain Java 8 Stream API features: map() vs flatMap() with a practical use-case.\",\n" +
                        "  \"What is garbage collection in Java? Briefly explain the differences between G1 and ZGC garbage collectors.\"\n" +
                        "]";
            case "interview_questions_springboot":
                return "[\n" +
                        "  \"What is the role of @SpringBootApplication annotation and what does it configure internally?\",\n" +
                        "  \"Explain the difference between @Component, @Service, @Repository, and @Controller annotations.\",\n" +
                        "  \"How does Spring Boot handle transaction management? Explain the propagation level in @Transactional.\",\n" +
                        "  \"What is the purpose of Spring Boot Actuator and how can we secure actuator endpoints?\",\n" +
                        "  \"How do you implement global exception handling in a Spring Boot REST API?\"\n" +
                        "]";
            case "interview_questions_fullstack":
                return "[\n" +
                        "  \"Explain the difference between client-side rendering (CSR) and server-side rendering (SSR).\",\n" +
                        "  \"What are CORS issues in web development? How do you resolve them in a Spring Boot & React architecture?\",\n" +
                        "  \"Explain Redux or Context API state management in React, and how it differs from passing props down manually.\",\n" +
                        "  \"How do you design a database schema to represent a one-to-many relationship with JPA/Hibernate on the backend?\",\n" +
                        "  \"Describe the flow of securing a REST API using JWT tokens from user login to subsequent requests.\"\n" +
                        "]";
            case "interview_evaluation":
                return generateDynamicMockEvaluation(prompt);
            case "resume_analysis":
                return "{\n" +
                        "  \"atsScore\": 84,\n" +
                        "  \"strengths\": [\n" +
                        "    \"Strong foundation in Java and Spring Boot ecosystem displayed in project experience.\",\n" +
                        "    \"Clear section headings and chronological formatting making parsing straightforward.\",\n" +
                        "    \"Excellent inclusion of databases and cloud platforms like PostgreSQL and AWS.\"\n" +
                        "  ],\n" +
                        "  \"missingSkills\": [\n" +
                        "    \"Docker and containerization tools.\",\n" +
                        "    \"CI/CD pipeline exposure (Jenkins, GitHub Actions).\",\n" +
                        "    \"Unit testing frameworks (JUnit, Mockito).\"\n" +
                        "  ],\n" +
                        "  \"improvements\": [\n" +
                        "    \"Quantify project achievements (e.g., 'Optimized query latency by 35%').\",\n" +
                        "    \"Add a dedicated section for technical certifications or professional achievements.\",\n" +
                        "    \"Ensure the resume does not exceed two pages and remove generic objectives.\"\n" +
                        "  ]\n" +
                        "}";
            case "roadmap":
                return "{\n" +
                        "  \"goal\": \"Crack TCS NQT in 30 days\",\n" +
                        "  \"duration\": \"30 Days\",\n" +
                        "  \"milestones\": [\n" +
                        "    {\n" +
                        "      \"title\": \"Week 1: Quantitative Aptitude & Logical Reasoning\",\n" +
                        "      \"topics\": [\"Number Systems\", \"Time & Work\", \"Data Interpretation\", \"Syllogisms\", \"Coding-Decoding\"],\n" +
                        "      \"tasks\": [\n" +
                        "        \"Solve 50 arithmetic problems focusing on percentage, profit & loss, and interest rates.\",\n" +
                        "        \"Practice 5 mock tests for reasoning patterns on standard prep sites.\",\n" +
                        "        \"Learn shortcuts for fast square roots and calculation techniques.\"\n" +
                        "      ],\n" +
                        "      \"resources\": [\n" +
                        "        \"YouTube: CareerRide / Feel Free to Learn Quantitative Aptitude playlists\",\n" +
                        "        \"Book: RS Aggarwal Quantitative Aptitude for competitive exams\"\n" +
                        "      ]\n" +
                        "    },\n" +
                        "    {\n" +
                        "      \"title\": \"Week 2: Verbal Ability & Basic Programming Theory\",\n" +
                        "      \"topics\": [\"Sentence Correction\", \"Reading Comprehension\", \"Data Structures (Arrays, Lists, Stacks)\", \"OOPs Fundamentals\"],\n" +
                        "      \"tasks\": [\n" +
                        "        \"Solve 3 practice reading comprehensions daily.\",\n" +
                        "        \"Revise definitions and complexities of common search/sort algorithms.\",\n" +
                        "        \"Solve 10 MCQ tests on basic C/Java theory.\"\n" +
                        "      ],\n" +
                        "      \"resources\": [\n" +
                        "        \"GeeksforGeeks: TCS NQT Preparation Guide\",\n" +
                        "        \"PrepInsta Verbal Ability section practice sets\"\n" +
                        "      ]\n" +
                        "    },\n" +
                        "    {\n" +
                        "      \"title\": \"Week 3: Coding Hands-On Practice\",\n" +
                        "      \"topics\": [\"String manipulation\", \"Matrix operations\", \"Basic Recursion\", \"Greedy techniques\"],\n" +
                        "      \"tasks\": [\n" +
                        "        \"Implement 15 standard coding questions (e.g. leap year, prime factors, Fibonacci, string reversal).\",\n" +
                        "        \"Practice programming inside limited IDE environments (without autocompletion) to simulate test conditions.\"\n" +
                        "      ],\n" +
                        "      \"resources\": [\n" +
                        "        \"LeetCode: Top Interview 150 Easy problems\",\n" +
                        "        \"Coding Ninjas: TCS NQT Coding Questions sheet\"\n" +
                        "      ]\n" +
                        "    },\n" +
                        "    {\n" +
                        "      \"title\": \"Week 4: Mock Tests & Revision\",\n" +
                        "      \"topics\": [\"Full length mock NQT tests\", \"Time management under stress\", \"Formula quick recall\"],\n" +
                        "      \"tasks\": [\n" +
                        "        \"Attempt at least 3 full-length timed mock exams.\",\n" +
                        "        \"Review wrong answers and compile a revision cheat sheet of important formulas.\",\n" +
                        "        \"Rest well before the exam day.\"\n" +
                        "      ],\n" +
                        "      \"resources\": [\n" +
                        "        \"TCS iON official sample mock test platform\",\n" +
                        "        \"Youth4work or FacePrep free TCS NQT online test series\"\n" +
                        "      ]\n" +
                        "    }\n" +
                        "  ]\n" +
                        "}";
            default:
                return "{}";
        }
    }

    private String generateDynamicMockEvaluation(String prompt) {
        List<String> questions = new ArrayList<>();
        List<String> answers = new ArrayList<>();

        try {
            String[] lines = prompt.split("\n");
            String currentQuestion = null;
            StringBuilder currentAnswer = new StringBuilder();

            for (String line : lines) {
                String trimmed = line.trim();
                
                // Break out of the loop once we hit the prompt instructions to avoid appending them to the 5th answer
                if (trimmed.startsWith("Evaluate each answer") || 
                    trimmed.startsWith("Provide:") || 
                    trimmed.contains("overallScore") ||
                    trimmed.contains("Your response must be")) {
                    break;
                }

                if (trimmed.startsWith("Question ") && trimmed.contains(":")) {
                    if (currentQuestion != null) {
                        questions.add(currentQuestion);
                        answers.add(currentAnswer.toString().trim());
                        currentAnswer = new StringBuilder();
                    }
                    int colonIdx = trimmed.indexOf(':');
                    currentQuestion = trimmed.substring(colonIdx + 1).trim();
                } else if (trimmed.startsWith("Answer ") && trimmed.contains(":")) {
                    int colonIdx = trimmed.indexOf(':');
                    currentAnswer.append(trimmed.substring(colonIdx + 1)).append("\n");
                } else if (currentQuestion != null && !trimmed.isEmpty()) {
                    currentAnswer.append(line).append("\n");
                }
            }

            if (currentQuestion != null) {
                questions.add(currentQuestion);
                answers.add(currentAnswer.toString().trim());
            }
        } catch (Exception e) {
            logger.error("Error parsing prompt for dynamic evaluation", e);
        }

        // Return generic mock if parsing fails
        if (questions.isEmpty()) {
            return getStaticMockEvaluation();
        }

        int totalScore = 0;
        StringBuilder evalsJson = new StringBuilder();

        for (int i = 0; i < questions.size(); i++) {
            String q = questions.get(i);
            String a = answers.get(i);

            int score = 0;
            String feedback = "";
            String correctAnswer = "";

            if (a.isEmpty() || a.equalsIgnoreCase("no answer") || a.toLowerCase().contains("don't know") || a.length() < 3) {
                score = 0;
                feedback = a.toLowerCase().contains("don't know")
                    ? "You skipped this question by selecting 'Don't Know'. Please review the expected concepts below to prepare."
                    : "No answer was provided. A structured response is required to evaluate technical understanding.";
                correctAnswer = getExpectedConcept(q);
            } else if (a.length() < 20) {
                score = 5;
                feedback = "Your answer is very brief. Try to elaborate on how this works under the hood and provide syntax details.";
                correctAnswer = getExpectedConcept(q);
            } else {
                score = 7 + (a.length() % 3); // 7, 8, or 9
                feedback = getCustomFeedback(q, a, score);
                correctAnswer = getExpectedConcept(q);
            }

            totalScore += score;

            try {
                evalsJson.append(String.format(
                    "    {\n" +
                    "      \"question\": %s,\n" +
                    "      \"userAnswer\": %s,\n" +
                    "      \"score\": %d,\n" +
                    "      \"correctAnswer\": %s,\n" +
                    "      \"feedback\": %s\n" +
                    "    }%s",
                    objectMapper.writeValueAsString(q),
                    objectMapper.writeValueAsString(a),
                    score,
                    objectMapper.writeValueAsString(correctAnswer),
                    objectMapper.writeValueAsString(feedback),
                    (i == questions.size() - 1) ? "" : ",\n"
                ));
            } catch (Exception e) {
                logger.error("Error serializing JSON for fallback evaluation", e);
            }
        }

        int overallScore = Math.round((float) totalScore * 10 / questions.size());
        String overallFeedback = String.format(
            "Based on the %d questions evaluated, your average performance is %d%%. " +
            "You demonstrated good technical recall, but leaving answers very brief or blank affects your rating. " +
            "Work on providing comprehensive conceptual descriptions and code block structures.",
            questions.size(),
            overallScore
        );

        return "{\n" +
                "  \"overallScore\": " + overallScore + ",\n" +
                "  \"overallFeedback\": \"" + overallFeedback + "\",\n" +
                "  \"evaluations\": [\n" +
                evalsJson.toString() + "\n" +
                "  ]\n" +
                "}";
    }

    private String getExpectedConcept(String q) {
        String lower = q.toLowerCase();
        if (lower.contains("memory model") || lower.contains("stack and heap")) {
            return "Expectation: Detail Java Memory Model JVM stack frames (for local primitives/references) vs. heap (for dynamic object allocation). Explain garbage collection, lifecycle boundaries, and thread isolation differences.";
        } else if (lower.contains("fail-fast") || lower.contains("fail-safe")) {
            return "Expectation: Explain that fail-fast iterators (e.g. ArrayList) throw ConcurrentModificationException immediately using modCount checks. Fail-safe/fail-tolerant iterators (e.g. CopyOnWriteArrayList) traverse a cloned array and allow concurrent edits.";
        } else if (lower.contains("concurrenthashmap")) {
            return "Expectation: Describe Java 8+ ConcurrentHashMap using synchronized bucket-head locking and CAS (Compare-And-Swap) updates rather than Java 7 segments, which improves concurrent throughput.";
        } else if (lower.contains("stream") && (lower.contains("map") || lower.contains("flatmap"))) {
            return "Expectation: Map is a one-to-one transformer returning a single mapped value. FlatMap is a one-to-many mapping that flattens a nested stream structure (like List<List<T>>) into a single consolidated stream.";
        } else if (lower.contains("garbage collection") || lower.contains("g1") || lower.contains("zgc")) {
            return "Expectation: Contrast G1 (region-based heap, throughput focus, predictable pauses) with ZGC (concurrent marking/compacting, colored pointers, load barriers, ultra-low latency pauses < 1ms).";
        } else if (lower.contains("springbootapplication")) {
            return "Expectation: Explain the meta-annotation composition: @SpringBootConfiguration (class configuration source), @EnableAutoConfiguration (imports classpath autoconfig classes), and @ComponentScan (package scanning).";
        } else if (lower.contains("component") || lower.contains("service") || lower.contains("repository") || lower.contains("controller")) {
            return "Expectation: Differentiate stereotype beans: @Component is the generic root; @Service contains business logic; @Repository triggers database exception translation; @Controller registers web routes.";
        } else if (lower.contains("transaction") || lower.contains("propagation") || lower.contains("transactional")) {
            return "Expectation: Define propagation levels: REQUIRED (default, joins current transaction or creates new) vs. REQUIRES_NEW (suspends current transaction and creates a new one).";
        } else if (lower.contains("actuator")) {
            return "Expectation: Actuator manages production metrics (health, info, env). Securing it requires restricting HTTP endpoints in Spring Security and enforcing authenticated roles.";
        } else if (lower.contains("exception handling") || lower.contains("controlleradvice")) {
            return "Expectation: Implement using @RestControllerAdvice / @ControllerAdvice and handler methods annotated with @ExceptionHandler(ExceptionClass.class) to return unified JSON response payloads.";
        } else if (lower.contains("csr") || lower.contains("ssr")) {
            return "Expectation: CSR downloads blank index.html and compiles UI in browser via JavaScript. SSR renders full HTML on server for SEO visibility and faster initial page paint.";
        } else if (lower.contains("cors")) {
            return "Expectation: CORS is a browser cross-origin policy. Fix by adding @CrossOrigin annotations in Spring controllers, WebMvcConfigurer mappings, or Vite configuration proxy rules.";
        } else if (lower.contains("redux") || lower.contains("context api")) {
            return "Expectation: Context API is built-in for light static values (theme, language) but re-renders all consumers. Redux uses an external single store with selectors and actions for heavy high-frequency state updates.";
        } else if (lower.contains("one-to-many") || lower.contains("relationship")) {
            return "Expectation: Map using @OneToMany and @ManyToOne. Best practice dictates using bidirectional mappings, Lazy fetch strategies, and mappedBy on parent to avoid join tables.";
        } else if (lower.contains("jwt") || lower.contains("securing")) {
            return "Expectation: Security lifecycle: client registers -> login returns JWT token -> client adds Bearer JWT to Authorization header -> backend filter decodes signature, validates claims, and sets security context.";
        }
        return "Expectation: Core theoretical concepts, implementation complexity bounds, reference imports, and framework annotations.";
    }

    private String getCustomFeedback(String q, String a, int score) {
        String lowerQ = q.toLowerCase();
        String lowerA = a.toLowerCase();

        if (lowerQ.contains("memory model") || lowerQ.contains("stack and heap")) {
            if (lowerA.contains("stack") && lowerA.contains("heap")) {
                return "Excellent identification of stack and heap division. For a higher score, clarify that the stack contains local references, whereas the actual objects always reside in the heap.";
            }
            return "Your description lacks a clear separation. Emphasize that Stack stores method calls and local pointers, while Heap hosts all dynamically created objects.";
        } else if (lowerQ.contains("fail-fast") || lowerQ.contains("fail-safe")) {
            if (lowerA.contains("concurrentmodificationexception")) {
                return "Great job mentioning ConcurrentModificationException! To expand, mention how fail-fast iterators detect changes using a modCount modification check.";
            }
            return "Define the exception thrown: fail-fast iterators throw ConcurrentModificationException immediately, whereas fail-safe iterators clone the underlying structure.";
        } else if (lowerQ.contains("concurrenthashmap")) {
            if (lowerA.contains("cas") || lowerA.contains("synchronized") || lowerA.contains("lock")) {
                return "Good answer. You highlighted lock-free CAS and bucket synchronizations. Explain that this is much more efficient than Java 7's Segment locks.";
            }
            return "Detail the synchronization mechanism: Java 8+ uses synchronized nodes only on bucket headers and Compare-And-Swap (CAS) operations to minimize lock contention.";
        } else if (lowerQ.contains("stream") && (lowerQ.contains("map") || lowerQ.contains("flatmap"))) {
            if (lowerA.contains("flatten") || lowerA.contains("list")) {
                return "Nice focus on collection flattening. Make sure to specify that map() always maintains a 1-to-1 input-output ratio, whereas flatMap() flattens stream results.";
            }
            return "Clarify the mapping output: map() maps an object to another object, while flatMap() flattens nested structures (e.g. stream of streams) into a single stream.";
        } else if (lowerQ.contains("garbage collection") || lowerQ.contains("g1") || lowerQ.contains("zgc")) {
            if (lowerA.contains("pause") || lowerA.contains("latency") || lowerA.contains("barrier")) {
                return "Good technical recall on latencies and concurrent phases. You can mention that G1 divides the heap into regions, while ZGC uses colored pointers.";
            }
            return "Focus on target differences: G1 aims for balance between pause times and throughput, while ZGC uses load barriers to achieve sub-millisecond pauses.";
        } else if (lowerQ.contains("springbootapplication")) {
            if (lowerA.contains("configuration") && lowerA.contains("autoconfiguration") && lowerA.contains("scan")) {
                return "Excellent breakdown of @SpringBootConfiguration, @EnableAutoConfiguration, and @ComponentScan annotations.";
            }
            return "Remember that it is composed of three annotations: @SpringBootConfiguration, @EnableAutoConfiguration for dependency imports, and @ComponentScan.";
        } else if (lowerQ.contains("component") || lowerQ.contains("service") || lowerQ.contains("repository") || lowerQ.contains("controller")) {
            if (lowerA.contains("translation") || lowerA.contains("database")) {
                return "Solid explanation! You correctly identified @Repository's JDBC exception translation and stereotyping features.";
            }
            return "Describe specialization characteristics: @Repository handles database exception translation, @Service handles transaction boundaries, and @Controller maps requests.";
        } else if (lowerQ.contains("transaction") || lowerQ.contains("propagation") || lowerQ.contains("transactional")) {
            if (lowerA.contains("required") && lowerA.contains("new")) {
                return "Good detail on REQUIRED and REQUIRES_NEW propagation. Explain that self-invocation bypasses transactional proxies as a framework caveat.";
            }
            return "Contrast the defaults: REQUIRED joins any existing transaction or creates a new one; REQUIRES_NEW suspends the active transaction to start independently.";
        } else if (lowerQ.contains("actuator")) {
            if (lowerA.contains("health") || lowerA.contains("security")) {
                return "Good point about exposing /health and protecting sensitive endpoints. Consider mentioning actuator roles in custom endpoint declarations.";
            }
            return "Make sure to discuss security: Actuator metrics (/health, /metrics) are sensitive and must be restricted to admin roles using Spring Security configurations.";
        } else if (lowerQ.contains("exception handling") || lowerQ.contains("controlleradvice")) {
            if (lowerA.contains("advice") || lowerA.contains("exceptionhandler")) {
                return "Perfect explanation! You covered @RestControllerAdvice and @ExceptionHandler. Explain custom API response structures to show production readiness.";
            }
            return "In Spring, global exception handling is built around @RestControllerAdvice class and methods containing @ExceptionHandler mapping exceptions.";
        } else if (lowerQ.contains("csr") || lowerQ.contains("ssr")) {
            if (lowerA.contains("seo") || lowerA.contains("server")) {
                return "Clear explanation of client vs. server rendering trade-offs and SEO impacts. Point out that SSR demands higher server-side resource allocation.";
            }
            return "Clarify the rendering target: CSR compiles the UI in the browser using Javascript, while SSR sends a fully populated HTML body from the server.";
        } else if (lowerQ.contains("cors")) {
            if (lowerA.contains("browser") || lowerA.contains("origin") || lowerA.contains("cross")) {
                return "Excellent. You noted that CORS is a browser security mechanism, not a backend limitation. Point out preflight OPTIONS request validations.";
            }
            return "Recall that CORS is enforced by the browser. Spring Boot handles it by allowing specific headers and origins in WebMvcConfigurer configurations.";
        } else if (lowerQ.contains("redux") || lowerQ.contains("context api")) {
            if (lowerA.contains("store") || lowerA.contains("drill") || lowerA.contains("render")) {
                return "Good explanation of rendering triggers. Emphasize that Redux uses a centralized store with reducers, preventing global Context re-renders.";
            }
            return "Highlight that Context API is best for simple values (themes), but causes re-renders across all consumers, while Redux optimizes complex state updates.";
        } else if (lowerQ.contains("one-to-many") || lowerQ.contains("relationship")) {
            if (lowerA.contains("mappedby") || lowerA.contains("lazy")) {
                return "Well explained! Bidirectional mapping with mappedBy preventing redundant join tables is the gold standard. Lazy loading avoids query inflation.";
            }
            return "Highlight mappedBy usage: place it on the @OneToMany side (parent) referencing the field in the @ManyToOne side (child) to keep database tables clean.";
        } else if (lowerQ.contains("jwt") || lowerQ.contains("securing")) {
            if (lowerA.contains("filter") || lowerA.contains("header") || lowerA.contains("bearer")) {
                return "Perfect walkthrough of the JWT filter chain interception, token extraction from headers, signature verification, and security context mapping.";
            }
            return "Specify filter steps: client passes Bearer token in request header -> filter parses -> signature is validated -> authentication is set in context.";
        }

        return "Solid attempt. You covered the primary concepts. To make this an outstanding response, support your logic with framework classes and complexity analysis.";
    }

    private String getStaticMockEvaluation() {
        return "{\n" +
                "  \"overallScore\": 75,\n" +
                "  \"overallFeedback\": \"Dynamic parsing fallback. Solid technical comprehension.\",\n" +
                "  \"evaluations\": [\n" +
                "    {\n" +
                "      \"question\": \"Explain Java Memory Model.\",\n" +
                "      \"userAnswer\": \"JVM splits memory into Stack and Heap.\",\n" +
                "      \"score\": 8,\n" +
                "      \"correctAnswer\": \"Stack is for thread execution; Heap is for object storage.\",\n" +
                "      \"feedback\": \"Good basic outline.\"\n" +
                "    }\n" +
                "  ]\n" +
                "}";
    }
}
