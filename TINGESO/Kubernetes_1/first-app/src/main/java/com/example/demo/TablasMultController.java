package com.example.demo;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TablasMultController {
    @GetMapping("/tablas/{number}")
    public String getMultiplicationTable(@PathVariable int number) {
        StringBuilder table = new StringBuilder();
        table.append("<strong>Tabla de multiplicar del ").append(number).append(":</strong><br>");
        table.append("<hr>");
        for (int i = 1; i <= 12; i++) {
            table.append(number).append(" x ").append(i).append(" = ").append(number * i).append("<br>");
        }
        return table.toString();
    }
}
