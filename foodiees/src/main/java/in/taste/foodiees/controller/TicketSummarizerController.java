package in.taste.foodiees.controller;

import in.taste.foodiees.dto.TicketHistoryDTO;
import in.taste.foodiees.dto.TicketRequestDTO;
import in.taste.foodiees.dto.TicketResponseDTO;
import in.taste.foodiees.service.TicketSummarizerService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class TicketSummarizerController {

    private TicketSummarizerService ticketSummarizerService;

    @Autowired
    public TicketSummarizerController(TicketSummarizerService ticketSummarizerService) {
        this.ticketSummarizerService = ticketSummarizerService;
    }

    @PostMapping("/summarize")
    public ResponseEntity<TicketResponseDTO> summarize(@Valid @RequestBody TicketRequestDTO ticketRequestDTO) {
        TicketResponseDTO result = ticketSummarizerService.summarize(ticketRequestDTO);
        return ResponseEntity.status(HttpStatus.OK).body(result);
    }

    @GetMapping("/oldTickets")
    public ResponseEntity<List<TicketHistoryDTO>> getOldTickets(@RequestParam String email) {
        List<TicketHistoryDTO> historyDTO = ticketSummarizerService.ticketHistory(email);
        return ResponseEntity.status(HttpStatus.OK).body(historyDTO);
    }
}
