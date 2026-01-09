package com.example.scholarship.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Application {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long studentId;
    private Long scholarshipId;
    private String status = "submitted";
    private LocalDateTime submittedAt = LocalDateTime.now();
    @Column(length = 2000)
    private String documents;

    public Application() {}
    public Long getId(){return id;} public void setId(Long id){this.id=id;}
    public Long getStudentId(){return studentId;} public void setStudentId(Long s){this.studentId=s;}
    public Long getScholarshipId(){return scholarshipId;} public void setScholarshipId(Long s){this.scholarshipId=s;}
    public String getStatus(){return status;} public void setStatus(String s){this.status=s;}
    public LocalDateTime getSubmittedAt(){return submittedAt;} public void setSubmittedAt(LocalDateTime t){this.submittedAt=t;}
    public String getDocuments(){return documents;} public void setDocuments(String d){this.documents=d;}
}
