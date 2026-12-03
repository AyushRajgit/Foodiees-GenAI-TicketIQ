package in.taste.foodiees.dto;

import in.taste.foodiees.enums.TicketCategory;
import in.taste.foodiees.enums.TicketPriority;
import in.taste.foodiees.enums.TicketSentiment;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class TicketHistoryDTO {
    private String originalIssue;

    private String summary;

    private TicketCategory category;

    private TicketPriority priority;

    private TicketSentiment sentiment;

    private String suggestedAction;

}
