package com.vistraa.ecommerce.controller;

import com.vistraa.ecommerce.model.Order;
import com.vistraa.ecommerce.model.Product;
import com.vistraa.ecommerce.repository.OrderRepository;
import com.vistraa.ecommerce.repository.ProductRepository;
import com.vistraa.ecommerce.repository.SavedDesignRepository;
import com.vistraa.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private SavedDesignRepository savedDesignRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/stats")
    @SuppressWarnings({"rawtypes", "unchecked"})
    public ResponseEntity getDashboardStats() {
        List allOrders = orderRepository.findAll();
        BigDecimal totalRevenue = BigDecimal.ZERO;
        int activeDispatches = 0;

        for (Object obj : allOrders) {
            Order o = (Order) obj;
            if (o.getTotalAmount() != null) {
                totalRevenue = totalRevenue.add(o.getTotalAmount());
            }
            if (!"DELIVERED".equalsIgnoreCase(o.getStatus())) {
                activeDispatches++;
            }
        }

        Map stats = new HashMap();
        stats.put("totalRevenue", totalRevenue);
        stats.put("totalOrders", allOrders.size());
        stats.put("activeDispatches", activeDispatches);
        stats.put("totalProducts", productRepository.count());
        stats.put("totalDesigns", savedDesignRepository.count());
        stats.put("totalUsers", userRepository.count());
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/orders")
    @SuppressWarnings({"rawtypes", "unchecked"})
    public ResponseEntity getAllOrders() {
        List allOrders = orderRepository.findAll();
        List result = new ArrayList();
        for (int i = allOrders.size() - 1; i >= 0; i--) {
            Order o = (Order) allOrders.get(i);
            Map map = new HashMap();
            map.put("id", o.getId());
            map.put("transactionOrderId", o.getTransactionOrderId());
            map.put("customerEmail", o.getUser() != null ? o.getUser().getEmail() : "guest@vistraa.com");
            map.put("shippingAddress", o.getShippingAddress() != null ? o.getShippingAddress() : "Standard Studio Dispatch");
            map.put("totalAmount", o.getTotalAmount());
            map.put("status", o.getStatus() != null ? o.getStatus() : "PAID");
            map.put("createdAt", o.getCreatedAt());
            map.put("itemCount", o.getItems() != null ? o.getItems().size() : 1);
            result.add(map);
        }
        return ResponseEntity.ok(result);
    }

    @PatchMapping("/orders/{id}/status")
    @SuppressWarnings({"rawtypes", "unchecked"})
    public ResponseEntity updateOrderStatus(@PathVariable("id") Long id, @RequestBody Map body) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found: " + id));
        String newStatus = String.valueOf(body.getOrDefault("status", "DISPATCHED_TO_VENDOR"));
        order.setStatus(newStatus);
        orderRepository.save(order);

        Map resp = new HashMap();
        resp.put("id", order.getId());
        resp.put("transactionOrderId", order.getTransactionOrderId());
        resp.put("status", order.getStatus());
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/products")
    public ResponseEntity<Product> createProduct(@RequestBody Product product) {
        return ResponseEntity.ok(productRepository.save(product));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable("id") Long id) {
        productRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}