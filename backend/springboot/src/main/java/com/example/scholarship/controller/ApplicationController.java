package com.example.scholarship.controller;

import com.example.scholarship.model.Application;
import com.example.scholarship.repository.ApplicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/applications")
public class ApplicationController {

    @Autowired
    private ApplicationRepository applicationRepository;

    @GetMapping
    public Object list() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Object principal = auth!=null? auth.getPrincipal() : null;
        if(principal instanceof Map){
            Map<?,?> user = (Map<?,?>) principal;
            Object role = user.get("role");
            Object id = user.get("id");
            if("student".equals(role) && id instanceof Number){
                Long studentId = ((Number)id).longValue();
                return applicationRepository.findByStudentId(studentId);
            }
        }
        return applicationRepository.findAll();
    }

    @PostMapping
    public Object submit(@RequestBody Map<String,Object> body){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Object principal = auth!=null? auth.getPrincipal() : null;
        if(!(principal instanceof Map)) return Map.of("msg","unauthorized");
        Map<?,?> user = (Map<?,?>) principal;
        Object id = user.get("id");
        if(!(id instanceof Number)) return Map.of("msg","unauthorized");
        Long studentId = ((Number)id).longValue();
        Number sch = (Number) body.get("scholarship_id");
        String docs = (String) body.getOrDefault("documents","{}");
        Application app = new Application();
        app.setStudentId(studentId);
        app.setScholarshipId(sch!=null? sch.longValue() : null);
        app.setDocuments(docs);
        Application saved = applicationRepository.save(app);
        return Map.of("msg","submitted","id",saved.getId());
    }

    @PostMapping("/verify")
    public Object verify(@RequestBody Map<String,Object> body){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Object principal = auth!=null? auth.getPrincipal() : null;
        if(!(principal instanceof Map)) return Map.of("msg","forbidden");
        Map<?,?> user = (Map<?,?>) principal;
        Object role = user.get("role");
        if(!("institution".equals(role) || "admin".equals(role))) return Map.of("msg","forbidden");
        Number appIdNum = (Number) body.get("application_id");
        String status = (String) body.get("status");
        if(appIdNum==null) return Map.of("msg","bad request");
        Long appId = appIdNum.longValue();
        Optional<Application> existing = applicationRepository.findById(appId);
        if(existing.isPresent()){
            Application e = existing.get();
            e.setStatus(status);
            applicationRepository.save(e);
            return Map.of("msg","updated");
        }
        return Map.of("msg","not found");
    }

    @DeleteMapping("/{id}")
    public Object withdraw(@PathVariable Long id){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Object principal = auth!=null? auth.getPrincipal() : null;
        if(!(principal instanceof Map)) return Map.of("msg","unauthorized");
        Map<?,?> user = (Map<?,?>) principal;
        Object role = user.get("role");
        Object uid = user.get("id");
        Optional<Application> existing = applicationRepository.findById(id);
        if(existing.isEmpty()) return Map.of("msg","not found");
        Application app = existing.get();
        if("student".equals(role)){
            if(!(uid instanceof Number) || app.getStudentId()==null || app.getStudentId().longValue() != ((Number)uid).longValue()){
                return Map.of("msg","forbidden");
            }
        }
        app.setStatus("withdrawn");
        applicationRepository.save(app);
        return Map.of("msg","withdrawn");
    }
}
