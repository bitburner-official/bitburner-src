import React, { useEffect, useState } from "react";
import * as monaco from "monaco-editor";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Table from "@mui/material/Table";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TableBody from "@mui/material/TableBody";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import type { SxProps, Theme } from "@mui/material";

import SettingsIcon from "@mui/icons-material/Settings";

import { makeTheme } from "./themes";

import { Modal } from "../../ui/React/Modal";
import { Page, Router } from "../../ui/Router";
import { useBoolean } from "../../ui/React/hooks";
import { Settings } from "../../Settings/Settings";
import { OptionsModal, OptionsModalProps } from "./OptionsModal";
import { useScriptEditorContext } from "./ScriptEditorContext";
import { CurrentKeyBindings, parseKeyCombinationsToString, ScriptEditorAction } from "../../utils/KeyBindingUtils";
import { DocumentationAutocomplete } from "../../Documentation/ui/DocumentationAutocomplete";
import { openDocumentationPopUp } from "../../Documentation/root";
import { defaultNsApiPage, openDocExternally } from "../../ui/React/Documentation";
import { DocumentationLink } from "../../ui/React/DocumentationLink";
import { debounce } from "lodash";

type IStandaloneCodeEditor = monaco.editor.IStandaloneCodeEditor;

interface IProps {
  editor: IStandaloneCodeEditor | null;
  onSave: () => Promise<void>;
  onRun: () => Promise<void>;
  onBeautify: () => Promise<void>;
}

/**
 * Converts a 1-based UTF-16 column to a 1-based status bar column.
 *
 * Tabs are counted according to their visual width, and each Unicode code point counts as one column, even if it
 * renders wider (such as CJK characters) or narrower (such as combining marks).
 *
 * For example, assume tabSize = 4:
 * - "abcd": positionColumn = 5. status bar column = 5.
 * - "\ta": positionColumn = 3. status bar column = 6. "\t" is 1 UTF-16 unit but spans 4 columns, plus 1 for "a".
 * - "ab\tc": positionColumn = 5. status bar column = 6. "ab" takes 2 columns; "\t" pads 2 columns to reach tab stop 4,
 *   plus 1 for "c".
 * - "🚀": positionColumn = 3. status bar column = 2. "🚀" takes 2 UTF-16 code units (\uD83D\uDE80), but is only 1
 *   Unicode code point.
 * - "👨‍👩‍👧‍👦": positionColumn = 12. status bar column = 8. "👨‍👩‍👧‍👦" takes 11 UTF-16 code units (4 emojis x 2 + 3 ZWJ
 *   characters), but consists of 7 Unicode code points. It typically renders as 1 glyph on screen.
 *
 * This works identically to https://github.com/microsoft/vscode/blob/9886482a4298ecc9cc8f4201c214f10183d37524/src/vs/editor/common/core/cursorColumns.ts#L61-L77
 */
function toStatusbarColumn(lineContent: string, positionColumn: number, tabSize: number): number {
  const text = lineContent.substring(0, positionColumn - 1);
  let result = 0;

  for (const char of text) {
    if (char === "\t") {
      result += tabSize - (result % tabSize);
    } else {
      result += 1;
    }
  }

  return result + 1;
}

function getSelectionStatus(editor: IStandaloneCodeEditor): string {
  // Wrap everything in a try/catch block to ensure the UI does not crash if monaco throws an unexpected error or our
  // code has subtle bugs such as race conditions.
  try {
    const selections = editor.getSelections();
    if (!selections || selections.length === 0) {
      return "";
    }

    const model = editor.getModel();
    let charactersSelected = 0;
    if (model) {
      for (const selection of selections) {
        charactersSelected += model.getCharacterCountInRange(selection);
      }
    }

    if (selections.length === 1) {
      const line = selections[0].positionLineNumber;
      const col = model
        ? toStatusbarColumn(model.getLineContent(line), selections[0].positionColumn, model.getOptions().tabSize)
        : selections[0].positionColumn;

      return charactersSelected > 0
        ? `Ln ${line}, Col ${col}\n(${charactersSelected} selected)`
        : `Ln ${line}, Col ${col}`;
    }

    return charactersSelected > 0
      ? `${selections.length} selections\n(${charactersSelected} chars selected)`
      : `${selections.length} selections`;
  } catch (error) {
    console.error(error);
    return "";
  }
}

function SelectionStatus({ editor, sx }: { editor: IStandaloneCodeEditor | null; sx?: SxProps<Theme> }) {
  const [text, setText] = useState("");

  useEffect(() => {
    if (!editor) {
      return;
    }

    setText(getSelectionStatus(editor));

    const debouncedUpdate = debounce(() => {
      setText(getSelectionStatus(editor));
    }, 200);

    // Fire when moving the cursor.
    const cursorSub = editor.onDidChangeCursorPosition(() => {
      debouncedUpdate();
    });
    // Fire when switching tabs (which calls editorRef.current.setModel).
    const modelSub = editor.onDidChangeModel(() => {
      debouncedUpdate();
    });
    // Fire when changing options such as tab size via editor.updateOptions.
    const configSub = editor.onDidChangeConfiguration(() => {
      debouncedUpdate();
    });

    return () => {
      debouncedUpdate.cancel();
      cursorSub.dispose();
      modelSub.dispose();
      configSub.dispose();
    };
  }, [editor]);

  return <Typography sx={sx}>{text}</Typography>;
}

export function Toolbar({ editor, onSave, onRun, onBeautify }: IProps) {
  const [ramInfoOpen, { on: openRAMInfo, off: closeRAMInfo }] = useBoolean(false);
  const [optionsOpen, { on: openOptions, off: closeOptions }] = useBoolean(false);

  const { ram, ramEntries, isUpdatingRAM, options, saveOptions } = useScriptEditorContext();

  const onOptionChange: OptionsModalProps["onOptionChange"] = (option, value) => {
    const newOptions = { ...options, [option]: value };
    saveOptions(newOptions);
    // delaying editor options update to avoid an issue
    // where switching between vim and regular modes causes some settings to be reset
    setTimeout(() => {
      editor?.updateOptions(newOptions);
    }, 100);
  };

  const onThemeChange = () => {
    monaco.editor.defineTheme("customTheme", makeTheme(Settings.EditorTheme));
  };

  return (
    <>
      <Box display="flex" flexDirection="row" sx={{ m: "4px" }} alignItems="center">
        <Button startIcon={<SettingsIcon />} onClick={openOptions} sx={{ mr: "4px" }}>
          Options
        </Button>
        <Button
          onClick={() => {
            onBeautify().catch((error) => console.error(error));
          }}
        >
          Beautify
        </Button>
        <Button
          color={isUpdatingRAM ? "secondary" : "primary"}
          sx={{ mx: "4px", whiteSpace: "nowrap" }}
          onClick={openRAMInfo}
        >
          {ram}
        </Button>
        <Tooltip title={parseKeyCombinationsToString(CurrentKeyBindings[ScriptEditorAction.Save])}>
          <Button
            onClick={() => {
              onSave().catch((error) => console.error(error));
            }}
          >
            Save
          </Button>
        </Tooltip>
        <Tooltip title={parseKeyCombinationsToString(CurrentKeyBindings[ScriptEditorAction.GoToTerminal])}>
          <Button sx={{ mx: "4px" }} onClick={() => Router.toPage(Page.Terminal)}>
            Terminal
          </Button>
        </Tooltip>
        <Tooltip title={parseKeyCombinationsToString(CurrentKeyBindings[ScriptEditorAction.Run])}>
          <Button
            sx={{ mr: "4px" }}
            onClick={() => {
              onRun().catch((error) => console.error(error));
            }}
          >
            Run
          </Button>
        </Tooltip>
        <SelectionStatus
          editor={editor}
          sx={{ margin: "0 4px", fontSize: "12px", whiteSpace: "pre", minWidth: "120px" }}
        />
        <DocumentationAutocomplete
          sx={{ marginRight: "4px" }}
          onChange={(path, external) => {
            if (external) {
              openDocExternally(path);
              return;
            }
            openDocumentationPopUp(path);
          }}
          width={300}
        />
        <Typography>
          <DocumentationLink
            page={defaultNsApiPage}
            fontSize="1.2rem"
            sx={{
              textDecorationThickness: "3px",
              textUnderlineOffset: "5px",
            }}
          >
            NS API documentation
          </DocumentationLink>
        </Typography>
      </Box>
      <OptionsModal
        open={optionsOpen}
        options={options}
        onClose={closeOptions}
        onOptionChange={onOptionChange}
        onThemeChange={onThemeChange}
      />
      <Modal open={ramInfoOpen} onClose={closeRAMInfo}>
        <Tooltip
          title={
            "Static RAM costs of individual functions used by this script. " +
            "Calling `ns.ramOverride()` with a constant number as the first statement in " +
            "your script will override the value here, as well."
          }
        >
          <Table>
            <TableBody>
              {ramEntries.map(([n, r]) => (
                <React.Fragment key={n + r}>
                  <TableRow>
                    <TableCell sx={{ color: Settings.theme.primary }}>{n}</TableCell>
                    <TableCell align="right" sx={{ color: Settings.theme.primary }}>
                      {r}
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </Tooltip>
      </Modal>
    </>
  );
}
