package in.taste.foodiees.service;

import in.taste.foodiees.dto.ChatClientRequest;
import in.taste.foodiees.dto.ChatClientResponse;
import in.taste.foodiees.entity.ChatMessage;
import in.taste.foodiees.entity.Conversation;
import in.taste.foodiees.enums.MessageRole;
import in.taste.foodiees.repository.ChatMessageRepository;
import in.taste.foodiees.repository.ConversationRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ChatClientService {

    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;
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

    public ChatClientService(ConversationRepository conversationRepository, ChatMessageRepository chatMessageRepository, ChatClient.Builder chatClient) {
        this.conversationRepository = conversationRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.chatClient = chatClient.build();
        this.HISTORY = new ArrayList<>();
    }

    public ChatClientResponse chatClient(ChatClientRequest message) {
        Conversation conversation;

        if (message.getConversationId() == null) {
            conversation = new Conversation();
            conversation.setEmail(message.getEmail());
            conversation = conversationRepository.save(conversation);
        }
        else {
            conversation = conversationRepository.findByIdAndEmail(message.getConversationId(), message.getEmail())
                    .orElseThrow(() -> new RuntimeException("Conversation not found"));
        }

        List<ChatMessage> previousMessages = chatMessageRepository.findByConversation_IdOrderByTimestampAsc(conversation.getId());

        for (ChatMessage chatMessage : previousMessages) {

            if (chatMessage.getRole() == MessageRole.USER) {
                HISTORY.add(new UserMessage(chatMessage.getContent()));
            } else {
                HISTORY.add(new AssistantMessage(chatMessage.getContent()));
            }
        }

        HISTORY.add(new UserMessage(message.getRequestMessage()));


        ChatClientResponse chatClientResponse = chatClient
                .prompt()
                .system(SYSTEM_PROMPT)
                .messages(HISTORY)
                .call()
                .entity(ChatClientResponse.class);

        chatClientResponse.setConversationId(conversation.getId());
        HISTORY.add(new AssistantMessage(chatClientResponse.getResponseMessage()));


        ChatMessage userMessage = new ChatMessage(conversation, MessageRole.USER, message.getRequestMessage());
        ChatMessage assistantMessage = new ChatMessage(conversation, MessageRole.ASSISTANT, chatClientResponse.getResponseMessage());

        chatMessageRepository.save(userMessage);
        chatMessageRepository.save(assistantMessage);

        return chatClientResponse;
    }
}
