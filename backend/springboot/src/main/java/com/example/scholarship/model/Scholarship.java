package com.example.scholarship.model;

import jakarta.persistence.*;

@Entity
public class Scholarship {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String title;
    @Column(length = 2000)
    private String description;
    @Column(length = 1000)
    private String eligibility;
    private String amount;
    private String status = "active";

    public Scholarship() {}
    public Long getId(){return id;} public void setId(Long id){this.id=id;}
    public String getTitle(){return title;} public void setTitle(String t){this.title=t;}
    public String getDescription(){return description;} public void setDescription(String d){this.description=d;}
    public String getEligibility(){return eligibility;} public void setEligibility(String e){this.eligibility=e;}
    public String getAmount(){return amount;} public void setAmount(String a){this.amount=a;}
    public String getStatus(){return status;} public void setStatus(String s){this.status=s;}
}
