package com.school.marks.repository;

import com.school.marks.entity.StudentMark;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MarkRepository extends JpaRepository<StudentMark, Integer> {

    List<StudentMark> findByMarksGreaterThanEqualOrderByMarksDesc(Integer minMarks);

    List<StudentMark> findBySubjectIgnoreCase(String subject);

    /** Top-N scorers: N is supplied through Pageable (PageRequest.of(0, limit)). */
    @Query("SELECT m FROM StudentMark m ORDER BY m.marks DESC, m.studentName ASC")
    List<StudentMark> findTopNByOrderByMarksDesc(Pageable pageable);

    long countByMarksGreaterThanEqual(Integer minMarks);

    /** One row: [count, average, max, min] - computed by MySQL, not in Java. */
    @Query("SELECT COUNT(m), AVG(m.marks), MAX(m.marks), MIN(m.marks) FROM StudentMark m")
    List<Object[]> overallStats();

    /** One row per subject: [subject, count, average, max]. */
    @Query("SELECT m.subject, COUNT(m), AVG(m.marks), MAX(m.marks) FROM StudentMark m GROUP BY m.subject ORDER BY m.subject")
    List<Object[]> subjectStats();
}
