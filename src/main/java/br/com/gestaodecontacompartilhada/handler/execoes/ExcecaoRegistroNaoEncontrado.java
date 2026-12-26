package br.com.gestaodecontacompartilhada.handler.execoes;

public class ExcecaoRegistroNaoEncontrado extends RuntimeException {
    public ExcecaoRegistroNaoEncontrado() {
        super("Registro não encontrado");
    }
    public ExcecaoRegistroNaoEncontrado(String message) {
        super(message);
    }
}
