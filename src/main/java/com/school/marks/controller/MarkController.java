package com.school.marks.controller;

import com.school.marks.dto.StudentMarkDTO;
import com.school.marks.dto.SummaryDTO;
import com.school.marks.service.MarkService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/marks")
public class MarkController {

    private final MarkService service;

    public MarkController(MarkService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<StudentMarkDTO> add(@Valid @RequestBody StudentMarkDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.add(dto));
    }

    @GetMapping
    public List<StudentMarkDTO> display() {
        return service.getAll();
    }

    @GetMapping("/{studentId}")
    public StudentMarkDTO getById(@PathVariable Integer studentId) {
        return service.getById(studentId);
    }

    @PutMapping("/{studentId}")
    public StudentMarkDTO update(@PathVariable Integer studentId, @Valid @RequestBody StudentMarkDTO dto) {
        return service.update(studentId, dto);
    }

    @DeleteMapping("/{studentId}")
    public ResponseEntity<Void> delete(@PathVariable Integer studentId) {
        service.delete(studentId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports/threshold")
    public List<StudentMarkDTO> threshold(@RequestParam Integer minMarks) {
        return service.getByThreshold(minMarks);
    }

    @GetMapping("/reports/subject")
    public List<StudentMarkDTO> subject(@RequestParam String subject) {
        return service.getBySubject(subject);
    }

    @GetMapping("/reports/top")
    public List<StudentMarkDTO> top(@RequestParam Integer limit) {
        return service.getTopScorers(limit);
    }

    @GetMapping("/reports/summary")
    public SummaryDTO summary() {
        return service.getSummary();
    }
}
