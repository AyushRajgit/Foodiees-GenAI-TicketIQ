package in.taste.foodiees.service;

import in.taste.foodiees.dto.ChatClientRequest;
import in.taste.foodiees.dto.ChatClientResponse;
import in.taste.foodiees.dto.ChatMessageResponseDTO;
import in.taste.foodiees.dto.ConversationResponseDTO;
import in.taste.foodiees.entity.ChatMessage;
import in.taste.foodiees.entity.Conversation;
import in.taste.foodiees.enums.MessageRole;
import in.taste.foodiees.repository.ChatMessageRepository;
import in.taste.foodiees.repository.ConversationRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class ChatClientService {

    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ChatClient chatClient;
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
    }

    public ChatClientResponse chatClient(ChatClientRequest message) {
        Conversation conversation;
        String email = normalizeEmail(message.getEmail());

        if (message.getConversationId() == null) {
            conversation = new Conversation();
            conversation.setEmail(email);
            conversation = conversationRepository.save(conversation);
        }
        else {
            conversation = conversationRepository.findByIdAndEmailIgnoreCase(message.getConversationId(), email)
                    .orElseThrow(() -> new RuntimeException("Conversation not found"));
        }

        List<ChatMessage> previousMessages = chatMessageRepository.findByConversation_IdOrderByTimestampAsc(conversation.getId());

        List<Message> history = new ArrayList<>();
        for (ChatMessage chatMessage : previousMessages) {

            if (chatMessage.getRole() == MessageRole.USER) {
                history.add(new UserMessage(chatMessage.getContent()));
            } else {
                history.add(new AssistantMessage(chatMessage.getContent()));
            }
        }

        history.add(new UserMessage(message.getRequestMessage()));


        ChatClientResponse chatClientResponse = chatClient
                .prompt()
                .system(SYSTEM_PROMPT)
                .messages(history)
                .call()
                .entity(ChatClientResponse.class);

        chatClientResponse.setConversationId(conversation.getId());
        ChatMessage userMessage = new ChatMessage(conversation, MessageRole.USER, message.getRequestMessage());
        ChatMessage assistantMessage = new ChatMessage(conversation, MessageRole.ASSISTANT, chatClientResponse.getResponseMessage());

        chatMessageRepository.save(userMessage);
        chatMessageRepository.save(assistantMessage);
        conversation.setUpdatedAt(LocalDateTime.now());
        conversationRepository.save(conversation);

        return chatClientResponse;
    }

    public List<ConversationResponseDTO> getConversations(String email) {
        List<Conversation> conversations = conversationRepository.findByEmailIgnoreCaseOrderByUpdatedAtDesc(normalizeEmail(email));

        List<ConversationResponseDTO> conversationResponse = new ArrayList<>();
        for (Conversation conversation : conversations) {
            conversationResponse.add(toConversationResponse(conversation));
        }

        return conversationResponse;
    }

    public Optional<ConversationResponseDTO> getConversation(Long conversationId, String email) {
        return conversationRepository.findByIdAndEmailIgnoreCase(conversationId, normalizeEmail(email))
                .map(this::toConversationResponse);
    }

    private ConversationResponseDTO toConversationResponse(Conversation conversation) {
        List<ChatMessageResponseDTO> chatMessages = new ArrayList<>();
        for (ChatMessage chatMessage : chatMessageRepository.findByConversation_IdOrderByTimestampAsc(conversation.getId())) {
            chatMessages.add(new ChatMessageResponseDTO(
                    chatMessage.getId(),
                    chatMessage.getRole(),
                    chatMessage.getContent(),
                    chatMessage.getTimestamp()
            ));
        }

        ConversationResponseDTO conversationResponseDTO = new ConversationResponseDTO(
                conversation.getId(),
                conversation.getEmail(),
                conversation.getCreatedAt(),
                conversation.getUpdatedAt(),
                chatMessages
        );

        return conversationResponseDTO;
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
