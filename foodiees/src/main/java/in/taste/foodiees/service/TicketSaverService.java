package in.taste.foodiees.service;

import in.taste.foodiees.dto.TicketHistoryDTO;
import in.taste.foodiees.dto.TicketRequestDTO;
import in.taste.foodiees.dto.TicketResponseDTO;
import in.taste.foodiees.entity.Ticket;
import in.taste.foodiees.repository.TicketSaverRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class TicketSaverService {

    private TicketSaverRepository ticketSaverRepository;

    public TicketSaverService(TicketSaverRepository ticketSaverRepository) {
        this.ticketSaverRepository = ticketSaverRepository;
    }

    public void saveTicket(TicketRequestDTO ticketRequestDTO, TicketResponseDTO ticketResponse) {
        Ticket ticket = new Ticket(
                ticketRequestDTO.getEmail(),
                ticketRequestDTO.getIssue(),
                ticketResponse.getSummary(),
                ticketResponse.getTicketCategory(),
                ticketResponse.getTicketPriority(),
                ticketResponse.getTicketSentiment(),
                ticketResponse.getSuggestedAction()
        );

        ticketSaverRepository.save(ticket);
    }

    public List<TicketHistoryDTO> ticketHistory(String email) {
        List<Ticket> tickets = ticketSaverRepository.findAllByEmail(email);

        List<TicketHistoryDTO> ticketHistoryDTO = new ArrayList<>();
        for (Ticket ticket : tickets) {
            ticketHistoryDTO.add(new TicketHistoryDTO(
                    ticket.getOriginalIssue(),
                    ticket.getSummary(),
                    ticket.getCategory(),
                    ticket.getPriority(),
                    ticket.getSentiment(),
                    ticket.getSuggestedAction()
            ));
        }

        return ticketHistoryDTO;
    }
}
