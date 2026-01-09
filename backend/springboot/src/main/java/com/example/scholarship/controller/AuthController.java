package com.example.scholarship.controller;

import com.example.scholarship.model.User;
import com.example.scholarship.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import com.example.scholarship.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User body){
        if(body.getName()==null || body.getEmail()==null || body.getPassword()==null)
            return ResponseEntity.badRequest().body(Map.of("msg","missing fields"));
        if(userRepository.findByEmail(body.getEmail()).isPresent())
            return ResponseEntity.badRequest().body(Map.of("msg","email exists"));
        if(body.getRole()==null) body.setRole("student");
        // NOTE: password stored in plain text for skeleton only
        User saved = userRepository.save(body);
        return ResponseEntity.status(201).body(Map.of("msg","registered","id",saved.getId()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String,String> body){
        String email = body.get("email");
        String password = body.get("password");
        var userOpt = userRepository.findByEmail(email);
        if(userOpt.isEmpty() || !userOpt.get().getPassword().equals(password)){
            return ResponseEntity.status(401).body(Map.of("msg","bad credentials"));
        }
        User u = userOpt.get();
        // create token with subject as string id and user object in claims (similar to Flask)
        Map<String,Object> claims = Map.of("user", Map.of("id", u.getId(), "role", u.getRole(), "email", u.getEmail()));
        String token = jwtUtil.generateToken(claims, String.valueOf(u.getId()));
        return ResponseEntity.ok(Map.of("access_token", token, "user", Map.of("id",u.getId(),"name",u.getName(),"role",u.getRole())));
    }
}
