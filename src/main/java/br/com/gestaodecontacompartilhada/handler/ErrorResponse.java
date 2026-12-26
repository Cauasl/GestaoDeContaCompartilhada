package br.com.gestaodecontacompartilhada.handler;

import org.springframework.http.HttpStatus;

public record ErrorResponse(String message, HttpStatus status) {
}
