package com.school.marks.service;

import com.school.marks.dto.StudentMarkDTO;
import com.school.marks.dto.SummaryDTO;
import java.util.List;

public interface MarkService {
    StudentMarkDTO add(StudentMarkDTO dto);
    List<StudentMarkDTO> getAll();
    StudentMarkDTO getById(Integer id);
    StudentMarkDTO update(Integer id, StudentMarkDTO dto);
    void delete(Integer id);
    List<StudentMarkDTO> getByThreshold(Integer minMarks);
    List<StudentMarkDTO> getBySubject(String subject);
    List<StudentMarkDTO> getTopScorers(Integer limit);
    SummaryDTO getSummary();
}
