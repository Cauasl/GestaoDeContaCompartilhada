package br.com.gestaodecontacompartilhada.handler.excecoes;

public class ExcecaoDataInvalida extends RuntimeException {
    public ExcecaoDataInvalida(String message) {
        super(message);
    }
    public ExcecaoDataInvalida() {
        super("A formatação da data não segue o padrão yyyy-MM-dd");
    }
}
