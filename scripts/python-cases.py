"""Writes what the real Python does, for tests/unit/python.test.ts:
python3 scripts/python-cases.py < tests/unit/python/programs.txt > tests/unit/python/cases.json"""
import ast, contextlib, io, json, sys

class Endless(BaseException): pass

def quiet(tree):
    """Lines that change nothing (Python may or may not stop there): both sides leave them out."""
    out = set()
    for n in ast.walk(tree):
        if isinstance(n, (ast.Break, ast.Continue, ast.Pass, ast.Global, ast.FunctionDef)): out.add(n.lineno)
        if isinstance(n, ast.While) and isinstance(n.test, ast.Constant): out.add(n.lineno)
    return out

def loose(tree):
    """Python counts the lines of these in its own way: only the end is compared."""
    return any(isinstance(n, (ast.ListComp, ast.DictComp, ast.GeneratorExp)) or isinstance(n, (ast.Expr, ast.Assign, ast.AugAssign, ast.Return)) and n.end_lineno != n.lineno
               or isinstance(getattr(n, 'body', None), list) and not isinstance(n, ast.Module) and n.body[0].lineno == n.lineno for n in ast.walk(tree))

def record(code):
    try: tree = ast.parse(code)
    except SyntaxError as e: return {'code': code, 'syntax': str(e)}
    skip, calls, open_, out = quiet(tree), [], {}, io.StringIO()
    def names(frame):
        r = {}
        for k, v in frame.f_locals.items():
            if k in frame.f_code.co_freevars: continue
            if k.startswith('__') or callable(v) and not isinstance(v, type) or type(v).__name__ == 'module': continue
            r[k] = repr(v)
            if len(r[k]) > 9000: raise Endless
        return r
    def close(frame):
        s = open_.get(id(frame))
        if s and s['line'] is not None and s['line'] not in skip: s['steps'].append([s['line'], names(frame)])
        if s: s['line'] = None
    count = [0]
    def trace(frame, event, arg):
        if frame.f_code.co_filename != '<p>': return None
        count[0] += 1
        if count[0] > 1500: raise Endless
        if event == 'call':
            s = {'name': '' if frame.f_code.co_name == '<module>' else frame.f_code.co_name, 'steps': [], 'line': None, 'ret': None}
            if s['name']: s['args'] = names(frame)
            open_[id(frame)] = s; calls.append(s); return trace
        s = open_[id(frame)]
        if event == 'line': close(frame); s['line'] = frame.f_lineno
        if event == 'exception': s['failed'] = True
        if event == 'return': close(frame); s['ret'] = repr(arg)
        return trace
    error = None
    with contextlib.redirect_stdout(out):
        sys.settrace(trace)
        try: exec(compile(code, '<p>', 'exec'), {'__name__': '__main__'})
        except Endless: return {'code': code, 'endless': True}
        except Exception as e:
            sys.settrace(None)
            tb = e.__traceback__
            while tb.tb_next: tb = tb.tb_next
            error = [type(e).__name__, str(e), tb.tb_lineno]
        finally: sys.settrace(None)
    return {'code': code, 'out': out.getvalue(), 'error': error, 'skip': sorted(skip), 'loose': loose(tree), 'calls': [{k: v for k, v in c.items() if k != 'line'} for c in calls]}

if __name__ == '__main__':
    sys.stdin.reconfigure(encoding='utf-8')
    import builtins
    def no_input(*_): raise EOFError
    builtins.input = no_input
    print('[\n' + ',\n'.join(json.dumps(record(p.strip('\n') + '\n'), ensure_ascii=False, separators=(',', ':')) for p in sys.stdin.read().split('\n---\n')) + '\n]')
