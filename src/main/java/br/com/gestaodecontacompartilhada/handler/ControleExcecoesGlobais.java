package br.com.gestaodecontacompartilhada.handler;

import br.com.gestaodecontacompartilhada.handler.excecoes.ExcecaoFormatacaoDataInvalida;
import br.com.gestaodecontacompartilhada.handler.excecoes.ExcecaoRegistroNaoEncontrado;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ControleExcecoesGlobais {

    @ExceptionHandler(ExcecaoRegistroNaoEncontrado.class)
    public ResponseEntity<ErrorResponse> handlerRegistroNaoEncontrado(ExcecaoRegistroNaoEncontrado e) {
        return new ResponseEntity<>(new ErrorResponse(e.getMessage(), HttpStatus.NOT_FOUND), HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(ExcecaoFormatacaoDataInvalida.class)
    public ResponseEntity<ErrorResponse> handlerFormatacaoDataInvalida(ExcecaoFormatacaoDataInvalida e) {
        return new ResponseEntity<>(new ErrorResponse(e.getMessage(), HttpStatus.BAD_REQUEST), HttpStatus.BAD_REQUEST);
    }
}
