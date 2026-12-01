package com.school.marks.config;

import com.school.marks.entity.StudentMark;
import com.school.marks.repository.MarkRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.util.List;

/** Inserts demo rows into MySQL only when the table is empty (real DB rows, not a mock array). */
@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seed(MarkRepository repo) {
        return args -> {
            if (repo.count() > 0) return;
            repo.saveAll(List.of(
                new StudentMark("Aarav Sharma", "Mathematics", 92, LocalDate.of(2026, 9, 12)),
                new StudentMark("Diya Patel", "Mathematics", 78, LocalDate.of(2026, 9, 12)),
                new StudentMark("Rohan Iyer", "Physics", 85, LocalDate.of(2026, 9, 14)),
                new StudentMark("Ananya Reddy", "Physics", 96, LocalDate.of(2026, 9, 14)),
                new StudentMark("Kabir Singh", "Chemistry", 64, LocalDate.of(2026, 9, 16)),
                new StudentMark("Meera Nair", "Chemistry", 88, LocalDate.of(2026, 9, 16)),
                new StudentMark("Vihaan Gupta", "English", 71, LocalDate.of(2026, 9, 18)),
                new StudentMark("Isha Menon", "English", 55, LocalDate.of(2026, 9, 18)),
                new StudentMark("Arjun Das", "Computer Science", 99, LocalDate.of(2026, 9, 20)),
                new StudentMark("Saanvi Rao", "Computer Science", 38, LocalDate.of(2026, 9, 20))
            ));
        };
    }
}
