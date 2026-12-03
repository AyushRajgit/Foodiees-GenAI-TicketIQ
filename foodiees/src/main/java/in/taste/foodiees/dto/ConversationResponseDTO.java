package in.taste.foodiees.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ConversationResponseDTO {
        private Long id;
        private String email;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private List<ChatMessageResponseDTO> messages;
}
