package com.pixelshield.backend.service;

import com.pixelshield.backend.dto.AlertResponse;
import com.pixelshield.backend.dto.ReportResponse;
import com.pixelshield.backend.model.Alert;
import com.pixelshield.backend.model.AlertSeverity;
import com.pixelshield.backend.repository.AlertRepository;
import com.pixelshield.backend.repository.LogEntryRepository;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.StringWriter;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final LogEntryRepository logEntryRepository;
    private final AlertRepository alertRepository;

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    public ReportResponse generateReport(LocalDateTime periodStart, LocalDateTime periodEnd) {
        long totalLogs = logEntryRepository.countByTimestampBetween(periodStart, periodEnd);
        List<Alert> alertsInPeriod = getAlertsInPeriod(periodStart, periodEnd);

        long criticalCount = alertsInPeriod.stream()
                .filter(a -> a.getSeverity() == AlertSeverity.CRITICAL)
                .count();

        long unresolvedCount = alertsInPeriod.stream()
                .filter(a -> !a.isResolved())
                .count();

        List<AlertResponse> topAlerts = alertsInPeriod.stream()
                .sorted((a, b) -> b.getSeverity().compareTo(a.getSeverity()))
                .limit(5)
                .map(this::toAlertResponse)
                .toList();

        return new ReportResponse(
                LocalDateTime.now(),
                periodStart,
                periodEnd,
                totalLogs,
                alertsInPeriod.size(),
                criticalCount,
                unresolvedCount,
                topAlerts
        );
    }

    public byte[] generateCsvReport(LocalDateTime periodStart, LocalDateTime periodEnd) throws IOException {
        List<Alert> alertsInPeriod = getAlertsInPeriod(periodStart, periodEnd);

        StringWriter sw = new StringWriter();
        CSVPrinter printer = new CSVPrinter(sw, CSVFormat.DEFAULT.builder()
                .setHeader("Titre", "Sévérité", "IP source", "Statut", "Créée le", "Résolue par", "Commentaire")
                .build());

        for (Alert alert : alertsInPeriod) {
            printer.printRecord(
                    alert.getTitle(),
                    alert.getSeverity(),
                    alert.getSourceIp(),
                    alert.isResolved() ? "Résolue" : "En attente",
                    alert.getCreatedAt().format(DATE_FORMAT),
                    alert.getResolvedBy() != null ? alert.getResolvedBy() : "-",
                    alert.getResolutionComment() != null ? alert.getResolutionComment() : "-"
            );
        }
        printer.flush();

        // BOM UTF-8 : permet à Excel d'afficher correctement les accents
        return ("﻿" + sw).getBytes(StandardCharsets.UTF_8);
    }

    public byte[] generatePdfReport(LocalDateTime periodStart, LocalDateTime periodEnd) throws DocumentException {
        List<Alert> alertsInPeriod = getAlertsInPeriod(periodStart, periodEnd);
        long criticalCount = alertsInPeriod.stream().filter(a -> a.getSeverity() == AlertSeverity.CRITICAL).count();
        long unresolvedCount = alertsInPeriod.stream().filter(a -> !a.isResolved()).count();

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 40, 40, 50, 50);
        PdfWriter.getInstance(document, out);
        document.open();

        Font titleFont = new Font(Font.HELVETICA, 18, Font.BOLD);
        Font subFont = new Font(Font.HELVETICA, 10, Font.NORMAL, java.awt.Color.GRAY);
        Font headerFont = new Font(Font.HELVETICA, 10, Font.BOLD, java.awt.Color.WHITE);
        Font cellFont = new Font(Font.HELVETICA, 9, Font.NORMAL);

        Paragraph title = new Paragraph("PIXEL SHIELD — Rapport de sécurité", titleFont);
        document.add(title);

        Paragraph period = new Paragraph(
                "Période : " + periodStart.format(DATE_FORMAT) + " — " + periodEnd.format(DATE_FORMAT)
                        + "\nGénéré le : " + LocalDateTime.now().format(DATE_FORMAT),
                subFont
        );
        period.setSpacingAfter(20);
        document.add(period);

        Paragraph summary = new Paragraph(
                "Résumé : " + alertsInPeriod.size() + " alerte(s) au total — "
                        + criticalCount + " critique(s) — " + unresolvedCount + " non résolue(s)",
                new Font(Font.HELVETICA, 11, Font.BOLD)
        );
        summary.setSpacingAfter(15);
        document.add(summary);

        PdfPTable table = new PdfPTable(6);
        table.setWidthPercentage(100);
        table.setWidths(new float[]{2.6f, 1.3f, 1.8f, 1.3f, 1.8f, 3f});

        for (String header : List.of("Titre", "Sévérité", "IP source", "Statut", "Créée le", "Résolution")) {
            PdfPCell cell = new PdfPCell(new Phrase(header, headerFont));
            cell.setBackgroundColor(new java.awt.Color(30, 30, 60));
            cell.setPadding(6);
            table.addCell(cell);
        }

        for (Alert alert : alertsInPeriod) {
            table.addCell(new PdfPCell(new Phrase(alert.getTitle(), cellFont)));
            table.addCell(new PdfPCell(new Phrase(alert.getSeverity().toString(), cellFont)));
            table.addCell(new PdfPCell(new Phrase(alert.getSourceIp(), cellFont)));
            table.addCell(new PdfPCell(new Phrase(alert.isResolved() ? "Résolue" : "En attente", cellFont)));
            table.addCell(new PdfPCell(new Phrase(alert.getCreatedAt().format(DATE_FORMAT), cellFont)));
            String resolution = alert.isResolved()
                    ? (alert.getResolvedBy() != null ? alert.getResolvedBy() : "?")
                        + (alert.getResolutionComment() != null && !alert.getResolutionComment().isBlank()
                            ? " : " + alert.getResolutionComment() : "")
                    : "-";
            table.addCell(new PdfPCell(new Phrase(resolution, cellFont)));
        }

        document.add(table);
        document.close();

        return out.toByteArray();
    }

    private List<Alert> getAlertsInPeriod(LocalDateTime start, LocalDateTime end) {
        return alertRepository.findByCreatedAtBetween(start, end).stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .toList();
    }

    private AlertResponse toAlertResponse(Alert alert) {
        return new AlertResponse(
                alert.getId(),
                alert.getTitle(),
                alert.getDescription(),
                alert.getSeverity(),
                alert.getSourceIp(),
                alert.isResolved(),
                alert.getCreatedAt(),
                alert.getResolutionComment(),
                alert.getResolvedBy(),
                alert.getResolvedAt(),
                alert.getFirstSeenAt()
        );
    }
}