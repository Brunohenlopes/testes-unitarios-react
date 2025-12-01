import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import ResetPasswordScreen from "../src/screens/ResetPasswordScreen";
import { Alert } from "react-native";

// Mock da navegação
const mockNavigate = jest.fn();

// Mock do serviço de autenticação
jest.mock("../src/services/auth", () => ({
  resetPassword: jest.fn(() => Promise.resolve())
}));

// Mock do Alert
jest.spyOn(Alert, 'alert');

import { resetPassword } from "../src/services/auth";

describe("ResetPasswordScreen - Testes", () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const setup = () => {
    return render(
      <ResetPasswordScreen navigation={{ navigate: mockNavigate }} />
    );
  };

  test("Renderiza os inputs e botões corretamente", () => {
    const { getByPlaceholderText, getByText } = setup();

    // Verifica se os componentes existem
    expect(getByPlaceholderText("Seu email")).toBeTruthy();
    expect(getByText("Enviar Link")).toBeTruthy();
    expect(getByText("Voltar para o login")).toBeTruthy();
  });

  test("Permite digitar email", () => {
    const { getByPlaceholderText } = setup();

    const emailInput = getByPlaceholderText("Seu email");

    fireEvent.changeText(emailInput, "teste@teste.com");

    expect(emailInput.props.value).toBe("teste@teste.com");
  });

  test("Exibe erro quando email está vazio", async () => {
    const { getByText } = setup();

    fireEvent.press(getByText("Enviar Link"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Por favor, informe seu email"
      );
    });
  });

  test("Exibe erro quando email é inválido (sem @)", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText("Seu email"), "emailinvalido");

    fireEvent.press(getByText("Enviar Link"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Por favor, insira um email válido"
      );
    });
  });

  test("Exibe erro quando email é inválido (sem .)", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText("Seu email"), "email@invalido");

    fireEvent.press(getByText("Enviar Link"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Por favor, insira um email válido"
      );
    });
  });

  test("Chama resetPassword com email correto", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText("Seu email"), "teste@teste.com");

    fireEvent.press(getByText("Enviar Link"));

    await waitFor(() => {
      expect(resetPassword).toHaveBeenCalledWith("teste@teste.com");
    });
  });

  test("Exibe alerta de sucesso após enviar link", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText("Seu email"), "teste@teste.com");

    fireEvent.press(getByText("Enviar Link"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Email Enviado",
        "Enviamos um link para redefinir sua senha para o email informado.",
        [{ text: 'OK', onPress: expect.any(Function) }]
      );
    });
  });

  test("Navega para Login ao clicar em Voltar para o login", () => {
    const { getByText } = setup();

    fireEvent.press(getByText("Voltar para o login"));

    expect(mockNavigate).toHaveBeenCalledWith("Login");
  });

  test("Exibe erro quando resetPassword falha", async () => {
    (resetPassword as jest.Mock).mockRejectedValueOnce(
      new Error("Erro ao enviar email")
    );

    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText("Seu email"), "teste@teste.com");

    fireEvent.press(getByText("Enviar Link"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Erro ao enviar email"
      );
    });
  });

});
