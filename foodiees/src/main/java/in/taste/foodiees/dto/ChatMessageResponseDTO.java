package in.taste.foodiees.dto;

import in.taste.foodiees.enums.MessageRole;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ChatMessageResponseDTO {
    private Long id;
    private MessageRole role;
    private String content;
    private LocalDateTime timestamp;
}
