package com.pixelshield.backend.repository;

import com.pixelshield.backend.model.BlockedIp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BlockedIpRepository extends JpaRepository<BlockedIp, Long> {

    List<BlockedIp> findAllByOrderByBlockedAtDesc();

    List<BlockedIp> findByActiveTrueOrderByBlockedAtDesc();

    List<BlockedIp> findByIpAddressAndActiveTrue(String ipAddress);

    @Modifying
    @Query("UPDATE BlockedIp b SET b.hits = b.hits + 1 WHERE b.id = :id")
    int incrementHits(@Param("id") Long id);
}