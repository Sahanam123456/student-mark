package com.school.marks.dto;

import java.util.List;

public record SummaryDTO(long totalRecords, double averageMarks, int highestMarks, int lowestMarks,
                         double passPercentage, List<SubjectStatDTO> subjects) {
}
