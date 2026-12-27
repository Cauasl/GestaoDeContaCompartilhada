package br.com.gestaodecontacompartilhada.handler.excecoes;

public class ExcecaoRegistroNaoEncontrado extends RuntimeException {
    public ExcecaoRegistroNaoEncontrado() {
        super("Registro não encontrado");
    }
    public ExcecaoRegistroNaoEncontrado(String message) {
        super(message);
    }
}
