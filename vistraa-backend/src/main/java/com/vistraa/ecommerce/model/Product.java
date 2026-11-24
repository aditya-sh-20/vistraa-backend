package com.vistraa.ecommerce.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private BigDecimal price;

    @Column(nullable = false)
    private Integer stockQuantity;

    private String category;

    private String imageUrl;

    // Fixed: Missing field required by ProductRepository.findBySentimentTag
    private String sentimentTag;

    @Builder.Default
    private String availableSizes = "S,M,L,XL";

    @Builder.Default
    private String fabricOptions = "Organic Cotton,Mulberry Silk,Heavy Fleece";

    @Builder.Default
    private String meshType = "tshirt";

}
