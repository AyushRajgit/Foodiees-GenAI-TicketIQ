package in.taste.foodiees.repository;

import in.taste.foodiees.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    Optional<Conversation> findByIdAndEmailIgnoreCase(Long id, String email);

    List<Conversation> findByEmailIgnoreCaseOrderByUpdatedAtDesc(String email);
}

