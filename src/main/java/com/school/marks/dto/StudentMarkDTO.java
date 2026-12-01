package com.school.marks.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record StudentMarkDTO(
        Integer studentId,

        @NotBlank(message = "Student name is required")
        @Size(max = 100, message = "Student name must be at most 100 characters")
        String studentName,

        @NotBlank(message = "Subject is required")
        @Size(max = 50, message = "Subject must be at most 50 characters")
        String subject,

        @NotNull(message = "Marks are required")
        @Min(value = 0, message = "Marks must be between 0 and 100")
        @Max(value = 100, message = "Marks must be between 0 and 100")
        Integer marks,

        @NotNull(message = "Exam date is required")
        LocalDate examDate) {
}
