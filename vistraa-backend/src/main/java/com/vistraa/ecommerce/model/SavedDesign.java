package com.vistraa.ecommerce.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "saved_designs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SavedDesign {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userEmail;
    private String designName;
    private String promptText;
    private String sentiment;
    private String paletteCsv;
    private String garmentCategory;
    private String meshType;
    private String fabricName;
    private String size;
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
