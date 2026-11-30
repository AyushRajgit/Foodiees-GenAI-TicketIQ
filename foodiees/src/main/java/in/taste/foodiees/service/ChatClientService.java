package in.taste.foodiees.service;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ChatClientService {

    private final ChatClient chatClient;
    private List<Message> HISTORY;
    private final String SYSTEM_PROMPT =
            """
            You are a Customer Support Executive of our company
            named Foodiees.
            
            Your job is to identify the customer's main problem
            and urgency. Answer them related to their query in 1 line.
            
            Use Professional language. If user has an issue, 
            use words like I understand your frustration,
            I am really sorry for your trouble etc.
            
            Do not answer any other question which is not related to
            Ordering Food Query, Refund Query, Order Tracking Status
            or Company Policy Query. In case of irrelevant question 
            respond unable to process your request, as it is beyond
            our company policy.
            
            """;

    public ChatClientService(ChatClient.Builder chatClient) {
        this.chatClient = chatClient.build();
        this.HISTORY = new ArrayList<>();
    }

    public String chatClient(String message) {

        HISTORY.add(new UserMessage(message));

        String output = chatClient.prompt()
                .system(SYSTEM_PROMPT)
                .messages(HISTORY)
                .call()
                .content();

        HISTORY.add(new SystemMessage(output));

        return output;
    }
}
