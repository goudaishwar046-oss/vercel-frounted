package com.example.scholarship.controller;

import com.example.scholarship.model.Scholarship;
import com.example.scholarship.repository.ScholarshipRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/scholarships")
public class ScholarshipController {

    @Autowired
    private ScholarshipRepository scholarshipRepository;

    @GetMapping
    public List<Scholarship> list() {
        return scholarshipRepository.findAll();
    }

    @PostMapping
    public Object create(@RequestBody Scholarship scholarship) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Object principal = auth!=null? auth.getPrincipal() : null;
        if(!(principal instanceof Map)) return Map.of("msg","forbidden");
        Map<?,?> user = (Map<?,?>) principal;
        Object role = user.get("role");
        if(role==null || !role.equals("admin")) return Map.of("msg","admin only");
        Scholarship saved = scholarshipRepository.save(scholarship);
        return Map.of("msg","created","id",saved.getId());
    }
}
