package com.vistraa.ecommerce.config;

import com.vistraa.ecommerce.model.Product;
import com.vistraa.ecommerce.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class CatalogSeeder {

    @Bean
    CommandLineRunner seedV2Catalog(ProductRepository productRepo) {
        return args -> {
            if (productRepo.count() < 3) {
                productRepo.deleteAll();
                Product p1 = new Product();
                p1.setName("Vistraa Aura Oversized Tee");
                p1.setPrice(new BigDecimal("129.00"));
                p1.setAvailableSizes("S,M,L,XL");
                p1.setFabricOptions("Organic Cotton,Supima Jersey,Bamboo Blend");
                p1.setMeshType("tshirt");
                p1.setDescription("AI-dyed breathable streetwear t-shirt adapted to your emotional palette.");
                p1.setCategory("T-SHIRT");
                p1.setImageUrl("/models/tshirt-preview.png");
                p1.setStockQuantity(100);
                Product p2 = new Product();
                p2.setName("Vistraa Nebula Heavyweight Hoodie");
                p2.setPrice(new BigDecimal("189.00"));
                p2.setAvailableSizes("S,M,L,XL");
                p2.setFabricOptions("Heavy Fleece,Brushed Cotton,Recycled Poly-Cotton");
                p2.setMeshType("hoodie");
                p2.setDescription("450 GSM luxury French terry hoodie with dynamic generative back-print.");
                p2.setCategory("HOODIE");
                p2.setImageUrl("/models/hoodie-preview.png");
                p2.setStockQuantity(100);
                Product p3 = new Product();
                p3.setName("Vistraa Ethereal Drape Saree");
                p3.setPrice(new BigDecimal("249.00"));
                p3.setAvailableSizes("Free Size");
                p3.setFabricOptions("Mulberry Silk,Chanderi Georgette,Organza Weave");
                p3.setMeshType("saree");
                p3.setDescription("Bespoke 6-yard fluid drape synthesized with affective color gradients.");
                p3.setCategory("SAREE");
                p3.setImageUrl("/models/saree-preview.png");
                p3.setStockQuantity(100);
                productRepo.saveAll(List.of(p1, p2, p3));
            }
        };
    }
}
