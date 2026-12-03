package in.taste.foodiees.controller;

import in.taste.foodiees.dto.ChatClientRequest;
import in.taste.foodiees.dto.ChatClientResponse;
import in.taste.foodiees.dto.ConversationResponseDTO;
import in.taste.foodiees.service.ChatClientService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class ChatClientController {

    private ChatClientService chatClientService;

    public ChatClientController(ChatClientService chatClientService) {
        this.chatClientService = chatClientService;
    }

    @PostMapping("/Chat")
    public ResponseEntity<ChatClientResponse> chatClient(@RequestBody ChatClientRequest message) {
         ChatClientResponse chatResponse = chatClientService.chatClient(message);
        return ResponseEntity.status(HttpStatus.OK).body(chatResponse);
    }

    @GetMapping("/conversations")
    public ResponseEntity<List<ConversationResponseDTO>> getConversations(@RequestParam String email) {
        return ResponseEntity.ok(chatClientService.getConversations(email));
    }

    @GetMapping("/conversations/{conversationId}")
    public ResponseEntity<ConversationResponseDTO> getConversation(@PathVariable Long conversationId, @RequestParam String email) {
        return chatClientService.getConversation(conversationId, email)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
