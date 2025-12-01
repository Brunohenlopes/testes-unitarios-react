# 🚀 Guia Rápido - Testes no ProjetoA3

## ⚡ Comandos Essenciais

```bash
# Executar todos os testes
npm test

# Executar em modo watch (re-executa ao salvar arquivos)
npm test -- --watch

# Executar com cobertura de código
npm test -- --coverage

# Executar um teste específico
npm test -- LoginScreen.test.tsx

# Limpar cache do Jest
npm test -- --clearCache
```

---

## 📝 Como Criar um Novo Teste

### 1. Criar arquivo de teste em `__tests__/`

```typescript
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import MeuComponente from '../src/screens/MeuComponente';

describe('MeuComponente - Testes', () => {
  
  test('renderiza corretamente', () => {
    const { getByTestId } = render(<MeuComponente />);
    expect(getByTestId('meu-elemento')).toBeTruthy();
  });

  test('responde a eventos', () => {
    const { getByTestId } = render(<MeuComponente />);
    fireEvent.press(getByTestId('meu-botao'));
    // Verificações...
  });

});
```

### 2. Adicionar testID nos componentes

```typescript
<TouchableOpacity testID="meu-botao" onPress={handlePress}>
  <Text>Clique aqui</Text>
</TouchableOpacity>

<TextInput testID="meu-input" value={value} onChangeText={setValue} />
```

---

## 🎯 Queries Mais Usadas

```typescript
const { getByTestId, getByText, queryByTestId } = render(<Component />);

// Buscar por testID (lança erro se não encontrar)
const elemento = getByTestId('meu-elemento');

// Buscar por texto
const botao = getByText('Clique aqui');

// Buscar sem lançar erro (retorna null se não encontrar)
const opcional = queryByTestId('elemento-opcional');
```

---

## 🔥 Eventos Comuns

```typescript
// Pressionar botão
fireEvent.press(getByTestId('botao'));

// Digitar em input
fireEvent.changeText(getByTestId('input'), 'novo texto');

// Aguardar ação assíncrona
await waitFor(() => {
  expect(mockFunction).toHaveBeenCalled();
});
```

---

## 🧪 Mocks

### Mockar função importada

```typescript
// No início do arquivo de teste
jest.mock('../src/services/auth', () => ({
  signIn: jest.fn(() => Promise.resolve()),
  signOut: jest.fn(() => Promise.resolve()),
}));

import { signIn } from '../src/services/auth';

// No teste
expect(signIn).toHaveBeenCalledWith('email@test.com', '123456');
```

### Mockar navegação

```typescript
const mockNavigate = jest.fn();

render(
  <MeuComponente navigation={{ navigate: mockNavigate }} />
);

fireEvent.press(getByTestId('botao'));
expect(mockNavigate).toHaveBeenCalledWith('OutraTela');
```

---

## ✅ Assertions Comuns

```typescript
// Elemento existe
expect(elemento).toBeTruthy();

// Elemento não existe
expect(elemento).toBeFalsy();

// Valor de prop
expect(input.props.value).toBe('texto esperado');

// Função foi chamada
expect(mockFn).toHaveBeenCalled();

// Função foi chamada com argumentos específicos
expect(mockFn).toHaveBeenCalledWith('arg1', 'arg2');

// Função foi chamada N vezes
expect(mockFn).toHaveBeenCalledTimes(2);
```

---

## 🐛 Debugging

### Ver estrutura renderizada

```typescript
const { debug } = render(<Component />);
debug(); // Imprime a árvore de componentes
```

### Ver elemento específico

```typescript
const elemento = getByTestId('meu-elemento');
console.log(elemento);
```

### Ver props de um elemento

```typescript
console.log(elemento.props);
```

---

## 📊 Cobertura de Código

```bash
# Gerar relatório de cobertura
npm test -- --coverage

# Ver relatório HTML
open coverage/lcov-report/index.html
```

---

## ⚠️ Problemas Comuns

### "Unable to find an element with testID"
**Solução:** Verifique se o testID está correto e se o componente foi renderizado.

### "Cannot read property 'X' of undefined"
**Solução:** Verifique se o mock está configurado corretamente.

### "Timeout - Async callback was not invoked"
**Solução:** Use `await waitFor()` para operações assíncronas.

### "Cannot log after tests are done"
**Solução:** Normal para callbacks assíncronos. Não afeta os testes.

---

## 📚 Recursos Úteis

- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

## 🎓 Boas Práticas

1. ✅ Use `testID` em vez de buscar por texto
2. ✅ Teste comportamento, não implementação
3. ✅ Mantenha testes simples e focados
4. ✅ Use `waitFor` para operações assíncronas
5. ✅ Mocke apenas o necessário
6. ✅ Nomeie testes de forma descritiva
7. ✅ Agrupe testes relacionados com `describe`
8. ✅ Limpe mocks entre testes se necessário

---

**Pronto para testar! 🚀**
