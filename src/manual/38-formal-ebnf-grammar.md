---
group: Guarantees & Spec
title: Formal EBNF Grammar
---

# Formal EBNF Grammar

The Veyll surface syntax is designed to be LL(k) unambiguous, free of context-sensitive lexer hacks, and fast to parse in a single deterministic pass (`veyl-syntax`). This page specifies the complete normative grammar for Veyll 1.0.x.

## Top-Level Compilation Unit

A `.vyl` file is a sequence of top-level declarations (`Item*`). Order of `state`, `constraint`, `invariant`, `struct`, `enum`, `fn`, `branch`, and `test` declarations is flexible; the compiler resolves all top-level symbols before lowering to HIR so forward references inside `fn` and `branch` work cleanly without header files.

```ebnf
Program        ::= Item*
Item           ::= UseDecl
                 | StructDecl
                 | EnumDecl
                 | StateDecl
                 | ConstraintDecl
                 | FnDecl
                 | BranchDecl
                 | TransitionDecl
                 | TestDecl

UseDecl        ::= "use" Path
Path           ::= Ident ("::" Ident)*
```

## Data Declarations (`struct`, `enum`)

Product and sum types must be finite and acyclic in layout so every frame size is statically known at compile time.

```ebnf
StructDecl     ::= "struct" Ident "{" FieldList? "}"
FieldList      ::= Field ("," Field)* ","?
Field          ::= Ident ":" Type

EnumDecl       ::= "enum" Ident "{" VariantList? "}"
VariantList    ::= Variant ("," Variant)* ","?
Variant        ::= Ident ("(" TypeList ")")?
TypeList       ::= Type ("," Type)*
```

## Temporal State & Constraint Rules

Every `state` binds a single tick parameter `(t)` and requires an explicit type and initial origin expression. Constraints and invariants bind a quantifier (`forall` or `exists`), an optional half-open range `a..b`, and a pure boolean predicate.

```ebnf
StateDecl      ::= "state" Ident "(" Ident ")" ":" Type "=" Expr

ConstraintDecl ::= ("constraint" | "invariant") Ident "{"
                   ("forall" | "exists") Ident ("in" Range)? ":" Expr
                   "}"
Range          ::= Expr ".." Expr
```

## Branches, Transitions & Functions

Branches introduce named reversible arms (`~>`). Each arm either assigns a single `State(t + 1)` target or opens a braced atomic block `{ Assign+ }` where all right-hand expressions evaluate against frame `t`.

```ebnf
BranchDecl     ::= "branch" Ident ("(" ParamList? ")")? "{" Arm+ "}"
TransitionDecl ::= "transition" Ident ("(" ParamList? ")")? "{" Arm "}"
Arm            ::= Ident "~>" (Assign | "{" Assign+ "}")
Assign         ::= Ident "(" Expr ")" "=" Expr

FnDecl         ::= "fn" Ident "(" ParamList? ")" (":" Type)? Block
ParamList      ::= Param ("," Param)* ","?
Param          ::= Ident ":" Type
```

## Statements & Expressions

Inside `fn` and `test` blocks, statements are strictly structured with explicit braces. Loops are bounded to integer ranges (`for i in start..end`), and `match` expressions require exhaustive coverage of the scrutinee's variants.

```ebnf
Block          ::= "{" Stmt* "}"
Stmt           ::= "let" Ident (":" Type)? "=" Expr
                 | "return" Expr?
                 | "if" Expr Block ("else" (Block | IfStmt))?
                 | "for" Ident "in" Range Block
                 | "assert" Expr
                 | Expr

Expr           ::= MatchExpr | BinaryExpr | UnaryExpr | Primary
MatchExpr      ::= "match" Expr "{" MatchArm ("," MatchArm)* ","? "}"
MatchArm       ::= Pattern "=>" Expr
Primary        ::= Literal
                 | Ident ("(" ArgList? ")")?
                 | Ident "{" FieldInitList? "}"
                 | Path
                 | "(" Expr ")"
```

## Conformance Rules for Parsers

1. **Nested block comments**: Any compliant lexer must track comment nesting depth (`/* /* */ */`) and emit a span error if EOF is reached at depth `> 0`.
2. **UTF-8 & BOM rejection**: A compliant parser rejects invalid UTF-8 byte sequences and rejects a leading UTF-8 BOM (`0xEF 0xBB 0xBF`) with diagnostic `E001`.
3. **Deterministic AST serialization**: AST nodes are serialized in source order with `BTreeMap`-ordered attribute maps so `veylc emit-ir` produces identical JSON across all host platforms.
4. **No ambiguous dangling `else`**: Because every `if` and `else` body requires braces `{ ... }`, the grammar is completely free of shift/reduce ambiguities.
5. **Reserved keyword enforcement**: All 22 reserved keywords are rejected as `Ident` tokens everywhere except after `.` in field projections if explicitly permitted by future editions; in Veyll 1.0, keywords are strictly reserved in all identifier positions.
