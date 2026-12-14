package com.pixelshield.backend.repository;

import com.pixelshield.backend.model.LogEntry;
import com.pixelshield.backend.model.LogLevel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;

import java.util.List;

@Repository
public interface LogEntryRepository extends JpaRepository<LogEntry, Long> {

    List<LogEntry> findByLevel(LogLevel level);

    List<LogEntry> findByIpAddress(String ipAddress);

    List<LogEntry> findAllByOrderByTimestampDesc();

    long countByIpAddressAndLevelAndTimestampAfterAndMessageContainingIgnoreCase(
            String ipAddress, LogLevel level, LocalDateTime since, String messageFragment);

    @Query("SELECT COUNT(DISTINCT l.username) FROM LogEntry l " +
           "WHERE l.ipAddress = :ip AND l.timestamp >= :since AND l.username IS NOT NULL")
    long countDistinctUsernameByIpAddressAndTimestampAfter(
            @Param("ip") String ip, @Param("since") LocalDateTime since);

    // ------------------------------------------------------------------
    // Détection : tentatives d'authentification échouées.
    // "%chou%" couvre échoué, échouée, echoue... sans dépendre de l'encodage des accents.
    // ------------------------------------------------------------------

    @Query("SELECT COUNT(l) FROM LogEntry l WHERE l.ipAddress = :ip AND l.timestamp >= :since " +
           "AND (LOWER(l.message) LIKE '%failed%' OR LOWER(l.message) LIKE '%chou%')")
    long countFailedAuthAttempts(@Param("ip") String ip, @Param("since") LocalDateTime since);

    @Query("SELECT MIN(l.timestamp) FROM LogEntry l WHERE l.ipAddress = :ip AND l.timestamp >= :since " +
           "AND (LOWER(l.message) LIKE '%failed%' OR LOWER(l.message) LIKE '%chou%')")
    LocalDateTime findFirstFailedAuthTimestamp(@Param("ip") String ip, @Param("since") LocalDateTime since);

    @Query("SELECT COUNT(DISTINCT l.username) FROM LogEntry l WHERE l.ipAddress = :ip AND l.timestamp >= :since " +
           "AND l.username IS NOT NULL " +
           "AND (LOWER(l.message) LIKE '%failed%' OR LOWER(l.message) LIKE '%chou%')")
    long countDistinctFailedUsernames(@Param("ip") String ip, @Param("since") LocalDateTime since);

    // ------------------------------------------------------------------
    // KPI / rapports : agrégations en base plutôt que findAll() en mémoire
    // ------------------------------------------------------------------

    long countByTimestampBetween(LocalDateTime start, LocalDateTime end);

    @Query("SELECT l.level, COUNT(l) FROM LogEntry l WHERE l.timestamp BETWEEN :start AND :end GROUP BY l.level")
    List<Object[]> countByLevelBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT l.timestamp FROM LogEntry l WHERE l.timestamp BETWEEN :start AND :end " +
           "AND l.level <> com.pixelshield.backend.model.LogLevel.INFO")
    List<LocalDateTime> findSuspiciousTimestampsBetween(@Param("start") LocalDateTime start,
                                                        @Param("end") LocalDateTime end);

    // ------------------------------------------------------------------
    // Détection : scan de ports (nombre de ports distincts visés par une même IP)
    // ------------------------------------------------------------------

    @Query("SELECT COUNT(DISTINCT l.port) FROM LogEntry l WHERE l.ipAddress = :ip AND l.timestamp >= :since " +
           "AND l.port IS NOT NULL")
    long countDistinctPortsByIp(@Param("ip") String ip, @Param("since") LocalDateTime since);

    @Query("SELECT MIN(l.timestamp) FROM LogEntry l WHERE l.ipAddress = :ip AND l.timestamp >= :since " +
           "AND l.port IS NOT NULL")
    LocalDateTime findFirstPortEventTimestamp(@Param("ip") String ip, @Param("since") LocalDateTime since);
}