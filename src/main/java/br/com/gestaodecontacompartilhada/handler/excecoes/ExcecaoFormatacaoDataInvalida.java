package br.com.gestaodecontacompartilhada.handler.excecoes;

public class ExcecaoFormatacaoDataInvalida extends RuntimeException {
    public ExcecaoFormatacaoDataInvalida(String message) {
        super(message);
    }
    public ExcecaoFormatacaoDataInvalida() {
        super("A formatação da data não segue o padrão yyyy-MM-dd");
    }
}
