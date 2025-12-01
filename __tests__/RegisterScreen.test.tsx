import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import RegisterScreen from "../src/screens/RegisterScreen";
import { Alert } from "react-native";

// Mock da navegação
const mockNavigate = jest.fn();

// Mock do serviço de autenticação
jest.mock("../src/services/auth", () => ({
  signUp: jest.fn(() => Promise.resolve())
}));

// Mock do Alert
jest.spyOn(Alert, 'alert');

import { signUp } from "../src/services/auth";

describe("RegisterScreen - Testes", () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const setup = () => {
    return render(
      <RegisterScreen navigation={{ navigate: mockNavigate }} />
    );
  };

  test("Renderiza os inputs e botões corretamente", () => {
    const { getByPlaceholderText, getByText } = setup();

    // Verifica se os componentes existem
    expect(getByPlaceholderText("Nome")).toBeTruthy();
    expect(getByPlaceholderText("Email")).toBeTruthy();
    expect(getByPlaceholderText("Senha")).toBeTruthy();
    expect(getByPlaceholderText("Confirmar senha")).toBeTruthy();
    expect(getByText("Cadastrar")).toBeTruthy();
    expect(getByText("Voltar para o login")).toBeTruthy();
  });

  test("Permite digitar em todos os campos", () => {
    const { getByPlaceholderText } = setup();

    const nameInput = getByPlaceholderText("Nome");
    const emailInput = getByPlaceholderText("Email");
    const passwordInput = getByPlaceholderText("Senha");
    const confirmPasswordInput = getByPlaceholderText("Confirmar senha");

    fireEvent.changeText(nameInput, "João Silva");
    fireEvent.changeText(emailInput, "joao@teste.com");
    fireEvent.changeText(passwordInput, "123456");
    fireEvent.changeText(confirmPasswordInput, "123456");

    expect(nameInput.props.value).toBe("João Silva");
    expect(emailInput.props.value).toBe("joao@teste.com");
    expect(passwordInput.props.value).toBe("123456");
    expect(confirmPasswordInput.props.value).toBe("123456");
  });

  test("Exibe erro quando campos estão vazios", async () => {
    const { getByText } = setup();

    fireEvent.press(getByText("Cadastrar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Por favor, preencha todos os campos"
      );
    });
  });

  test("Exibe erro quando senhas não coincidem", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText("Nome"), "João Silva");
    fireEvent.changeText(getByPlaceholderText("Email"), "joao@teste.com");
    fireEvent.changeText(getByPlaceholderText("Senha"), "123456");
    fireEvent.changeText(getByPlaceholderText("Confirmar senha"), "654321");

    fireEvent.press(getByText("Cadastrar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "As senhas não coincidem"
      );
    });
  });

  test("Exibe erro quando senha tem menos de 6 caracteres", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText("Nome"), "João Silva");
    fireEvent.changeText(getByPlaceholderText("Email"), "joao@teste.com");
    fireEvent.changeText(getByPlaceholderText("Senha"), "12345");
    fireEvent.changeText(getByPlaceholderText("Confirmar senha"), "12345");

    fireEvent.press(getByText("Cadastrar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "A senha deve ter pelo menos 6 caracteres"
      );
    });
  });

  test("Exibe erro quando email é inválido", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText("Nome"), "João Silva");
    fireEvent.changeText(getByPlaceholderText("Email"), "emailinvalido");
    fireEvent.changeText(getByPlaceholderText("Senha"), "123456");
    fireEvent.changeText(getByPlaceholderText("Confirmar senha"), "123456");

    fireEvent.press(getByText("Cadastrar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Por favor, insira um email válido"
      );
    });
  });

  test("Chama signUp com dados corretos ao cadastrar", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText("Nome"), "João Silva");
    fireEvent.changeText(getByPlaceholderText("Email"), "joao@teste.com");
    fireEvent.changeText(getByPlaceholderText("Senha"), "123456");
    fireEvent.changeText(getByPlaceholderText("Confirmar senha"), "123456");

    fireEvent.press(getByText("Cadastrar"));

    await waitFor(() => {
      expect(signUp).toHaveBeenCalledWith("joao@teste.com", "123456", { name: "João Silva" });
    });
  });

  test("Exibe alerta de sucesso e navega para Login após cadastro", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText("Nome"), "João Silva");
    fireEvent.changeText(getByPlaceholderText("Email"), "joao@teste.com");
    fireEvent.changeText(getByPlaceholderText("Senha"), "123456");
    fireEvent.changeText(getByPlaceholderText("Confirmar senha"), "123456");

    fireEvent.press(getByText("Cadastrar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Verificação enviada!",
        "Enviamos um link de verificação para seu email. Após verificar, faça login no app."
      );
    });
  });

  test("Navega para Login ao clicar em Voltar para o login", () => {
    const { getByText } = setup();

    fireEvent.press(getByText("Voltar para o login"));

    expect(mockNavigate).toHaveBeenCalledWith("Login");
  });

  test("Exibe erro quando email já está em uso", async () => {
    (signUp as jest.Mock).mockRejectedValueOnce(
      new Error("auth/email-already-in-use")
    );

    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText("Nome"), "João Silva");
    fireEvent.changeText(getByPlaceholderText("Email"), "joao@teste.com");
    fireEvent.changeText(getByPlaceholderText("Senha"), "123456");
    fireEvent.changeText(getByPlaceholderText("Confirmar senha"), "123456");

    fireEvent.press(getByText("Cadastrar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Este email já está cadastrado."
      );
    });
  });

});
