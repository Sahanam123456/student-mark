package com.school.marks.service;

import com.school.marks.dto.StudentMarkDTO;
import com.school.marks.dto.SubjectStatDTO;
import com.school.marks.dto.SummaryDTO;
import com.school.marks.entity.StudentMark;
import com.school.marks.exception.ResourceNotFoundException;
import com.school.marks.repository.MarkRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class MarkServiceImpl implements MarkService {

    private final MarkRepository repository;

    public MarkServiceImpl(MarkRepository repository) {
        this.repository = repository;
    }

    @Override
    public StudentMarkDTO add(StudentMarkDTO dto) {
        validate(dto);
        StudentMark entity = new StudentMark();
        apply(entity, dto);
        return toDto(repository.save(entity));
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentMarkDTO> getAll() {
        return repository.findAll(Sort.by(Sort.Direction.ASC, "studentId")).stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public StudentMarkDTO getById(Integer id) {
        return toDto(find(id));
    }

    @Override
    public StudentMarkDTO update(Integer id, StudentMarkDTO dto) {
        validate(dto);
        StudentMark entity = find(id);
        apply(entity, dto);
        return toDto(repository.save(entity));
    }

    @Override
    public void delete(Integer id) {
        repository.delete(find(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentMarkDTO> getByThreshold(Integer minMarks) {
        if (minMarks == null || minMarks < 0 || minMarks > 100) {
            throw new IllegalArgumentException("minMarks must be between 0 and 100");
        }
        return repository.findByMarksGreaterThanEqualOrderByMarksDesc(minMarks).stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentMarkDTO> getBySubject(String subject) {
        if (subject == null || subject.isBlank()) {
            throw new IllegalArgumentException("Subject must not be blank");
        }
        return repository.findBySubjectIgnoreCase(subject.trim()).stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentMarkDTO> getTopScorers(Integer limit) {
        if (limit == null || limit < 1 || limit > 100) {
            throw new IllegalArgumentException("limit must be between 1 and 100");
        }
        return repository.findTopNByOrderByMarksDesc(PageRequest.of(0, limit)).stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public SummaryDTO getSummary() {
        Object[] o = repository.overallStats().get(0);
        long total = ((Number) o[0]).longValue();
        if (total == 0) {
            return new SummaryDTO(0, 0, 0, 0, 0, List.of());
        }
        long passed = repository.countByMarksGreaterThanEqual(40);
        List<SubjectStatDTO> subjects = repository.subjectStats().stream()
                .map(r -> new SubjectStatDTO((String) r[0], ((Number) r[1]).longValue(),
                        round(((Number) r[2]).doubleValue()), ((Number) r[3]).intValue()))
                .toList();
        return new SummaryDTO(total, round(((Number) o[1]).doubleValue()), ((Number) o[2]).intValue(),
                ((Number) o[3]).intValue(), round(passed * 100.0 / total), subjects);
    }

    private double round(double v) {
        return Math.round(v * 10.0) / 10.0;
    }

    private StudentMark find(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student mark record " + id + " was not found"));
    }

    private void validate(StudentMarkDTO dto) {
        if (dto.subject() == null || dto.subject().isBlank()) {
            throw new IllegalArgumentException("Subject must not be blank");
        }
        if (dto.marks() == null || dto.marks() < 0 || dto.marks() > 100) {
            throw new IllegalArgumentException("Marks must be between 0 and 100");
        }
    }

    private void apply(StudentMark e, StudentMarkDTO d) {
        e.setStudentName(d.studentName().trim());
        e.setSubject(d.subject().trim());
        e.setMarks(d.marks());
        e.setExamDate(d.examDate());
    }

    private StudentMarkDTO toDto(StudentMark e) {
        return new StudentMarkDTO(e.getStudentId(), e.getStudentName(), e.getSubject(), e.getMarks(), e.getExamDate());
    }
}
