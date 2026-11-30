package in.taste.foodiees.controller;

import in.taste.foodiees.service.ChatClientService;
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
    public String chatClient(@RequestBody String message) {
        String response = chatClientService.chatClient(message);
        return response;
    }
}
