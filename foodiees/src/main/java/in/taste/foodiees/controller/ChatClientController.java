package in.taste.foodiees.controller;

import in.taste.foodiees.dto.ChatClientRequest;
import in.taste.foodiees.dto.ChatClientResponse;
import in.taste.foodiees.service.ChatClientService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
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
}
