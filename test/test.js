'use strict';

var test                 = require('node:test'),
    describe             = test.describe,
    it                   = test.it,
    should               = require('should'),
    RoadMarks            = require('./../src/RoadMarks'),
    fs                   = require('fs'),
    jsonMock             = require('./jsonMock'),
    path                 = require('path'),
    lexer                = require('marked').lexer,
    PROJECT_PATH         = path.resolve(__dirname + '/fixture'),
    DOC_PATH             = path.resolve(__dirname + '/fixture/doc'),
    README_PATH          = path.resolve(__dirname + '/fixture/README.MD'),
    README2_PATH         = path.resolve(__dirname + '/fixture/doc/README.MD'),
    INSTALLATION_PATH    = path.resolve(__dirname + '/fixture/doc/installation.md'),
    IGNORE_PATH          = path.resolve(__dirname + '/fixture/doc/markup/ignore.mD'),
    FILE_NOT_EXISTS_PATH = path.resolve(__dirname + '/file_not_exists');


describe('Roadmarks', function () {
    it('Should initiate', function () {

        var rm = new RoadMarks();
        should.exist(rm);
        // getters
        rm.should.have.property('get').which.is.a.Function;
        rm.should.have.property('getSync').which.is.a.Function;
        rm.should.have.property('getDefaultPattern').which.is.a.Function;
        rm.should.have.property('getDefaultExcludes').which.is.a.Function;
        // setters
        rm.should.have.property('set').which.is.a.Function;
        rm.should.have.property('setDefaultPattern').which.is.a.Function;
        // methods
        rm.should.have.property('findDocFiles').which.is.a.Function;
        // methods
    });
});


describe('File parser', function () {

    it('Should index content', function () {

        var rm = new RoadMarks();

        rm.harvest([], README_PATH).should.eql({
            title: 'README',
            items: []
        });

        rm.harvest(lexer(fs.readFileSync(README_PATH, 'utf8')), README_PATH).should.eql(jsonMock('file.cache'));

    });

    it('Should get data from cache', function (t, next) {

        var rm = new RoadMarks();
        rm.getSync(README_PATH).should.be.false;

        rm.get(FILE_NOT_EXISTS_PATH, function (error, nofile) {

            should.exists(error);
            should(nofile).be.null;

            rm.get(README_PATH, function (error, entry) {

                should.not.exist(error);
                entry.should.eql(jsonMock('file.cache'));

                rm.get(README_PATH, function (error, entry2) {
                    should.not.exist(error);
                    should(entry2).be.equal(entry);
                });

                next();
            });
        });
    });
});

describe('File map', function () {

    it('Should understand config', function () {

        var rm = new RoadMarks();
        rm.getDefaultPattern().should.be.equal('/**/+(*.+(MD|md|mD|Md))');
        rm.getDefaultExcludes().should.be.eql([/node_modules/]);
        rm.setDefaultPattern('/**/*');
        rm.getDefaultPattern().should.be.equal('/**/*');

        var rm2 = new RoadMarks({
            defaultPattern : '~',
            defaultExcludes: [/\.git/]
        });
        rm2.getDefaultPattern().should.be.equal('~');
        rm2.getDefaultExcludes().should.be.eql([/\.git/]);
    });

    it('Should be able to map files in the project', function (t, next) {

        var rm = new RoadMarks();
        rm.findDocFiles(PROJECT_PATH, PROJECT_PATH, false, function (error, list) {

            should.not.exist(error);
            should(list).be.eql(jsonMock('file.list'));
            next();
        });
    });

    it('Should beable to organize files in the project', function (t, next) {

        var rm = new RoadMarks();
        rm.organizeFiles(jsonMock('file.list'), function (error, tree) {

            should.not.exist(error);
            should(tree).be.eql(jsonMock('file.map'));
            next();
        });

    });
});

describe('Process file', function () {

    it('Should find non-ignored blocks', function (t, done) {
        var rm = new RoadMarks(),
            actual = [];
        rm.parse(fs.readFileSync(IGNORE_PATH, 'utf8'), IGNORE_PATH, function (tag, filePath, cb) {
            filePath.should.eql(IGNORE_PATH);
            actual.push(tag);
            cb(null, tag);
        }, function (tag, filePath, cb) {
            filePath.should.eql(IGNORE_PATH);
            cb(null, 'TAG-CONTENT');
        }, function (error, blockData) {
            should.not.exist(error);
            blockData.should.eql(fs.readFileSync(__dirname + '/mockups/parse.emde', 'utf8'));
            // we don't test blockData as it's dynamic
            actual.should.eql(jsonMock('tags.ignore'));
            done();

        });
    });

    it('Generate index - content', function (t, next) {
        var rm = new RoadMarks(),
            tag = {notop: true, noparent: true, nosiblings: true};
        rm.process(tag, IGNORE_PATH, PROJECT_PATH, function (error, tag) {
            tag.should.eql(jsonMock('content.index'));
            next();
        });
    });

    it('Generate index - tree', function (t, next) {
        var rm = new RoadMarks(),
            tag = {
                tree      : 'markup',
                nocontent : true,
                nosiblings: false
            };
        rm.process(tag, INSTALLATION_PATH, DOC_PATH, function (error, tag) {
            tag.should.eql(jsonMock('content.tree'));
            next();
        });
    });

    it('Generate index - depth', function (t, next) {
        var rm = new RoadMarks(),
            tag = {
                tree : '*',
                depth: 1
            };
        rm.process(tag, README_PATH, PROJECT_PATH, function (error, tag) {
            tag.should.eql(jsonMock('content.depth'));

            next();

        });
    });

});

describe('Formatter', function () {

    it('Format inner index', function (t, done) {

        var rm = new RoadMarks();
        rm.defaultFormatter(jsonMock('content.index'), IGNORE_PATH, PROJECT_PATH, function (error, lines) {

            //fs.writeFileSync(__dirname + '/mockups/flat.emde', lines, 'utf8');
            lines.should.eql(fs.readFileSync(__dirname + '/mockups/flat.emde', 'utf8'));

            rm.process({}, README_PATH, PROJECT_PATH, function (error, tag) {
                rm.defaultFormatter(tag, README_PATH, PROJECT_PATH, function (error, lines) {
                    //fs.writeFileSync(__dirname + '/mockups/tree.emde', lines, 'utf8');
                    lines.should.eql(fs.readFileSync(__dirname + '/mockups/tree.emde', 'utf8'));
                    done();
                });
            });
        });
    });

    it('Format full toc', function (t, done) {
        var rm = new RoadMarks();
        rm.process({}, INSTALLATION_PATH, PROJECT_PATH, function (error, tag) {
            rm.defaultFormatter(tag, INSTALLATION_PATH, PROJECT_PATH, function (error, lines) {
                //fs.writeFileSync(__dirname + '/mockups/install.toc.emde', lines, 'utf8');
                lines.should.eql(fs.readFileSync(__dirname + '/mockups/install.toc.emde', 'utf8'));

                rm.process({nosiblings: false}, README2_PATH, DOC_PATH, function (error, tag) {
                    rm.defaultFormatter(tag, README2_PATH, PROJECT_PATH, function (error, lines) {
                        //fs.writeFileSync(__dirname + '/mockups/readme2.toc.emde', lines, 'utf8');
                        lines.should.eql(fs.readFileSync(__dirname + '/mockups/readme2.toc.emde', 'utf8'));
                        done();
                    });
                });
            });
        });
    });

});

describe('.git and .hg ignoring', function () {

    ['.git', '.hg'].forEach(function (vcs) {

        it('Should not list directory containing ' + vcs + ' subfolder', function (t, next) {

            var vcsPath = DOC_PATH + '/markup/' + vcs;
            fs.mkdirSync(vcsPath, {recursive: true});
            t.after(function () {
                fs.rmSync(vcsPath, {recursive: true, force: true});
            });

            var rm = new RoadMarks();
            rm.findDocFiles(PROJECT_PATH, PROJECT_PATH, false, function (error, list) {
                should.not.exist(error);
                should(list).be.eql(jsonMock('file.list.git'));
                next();
            });
        });
    });

});

describe('Header links', function () {

    it('Complex links', function () {

        var rm = new RoadMarks();
        rm.linkize('1.2.3-a Łukasz_testing? header `special characters`;.,links How+they%20 behave').should.eql('123-a-%C5%81ukasz_testing-header-special-characterslinks-howthey20-behave');
    });

});

describe('Ordered file trees', function () {
    it('Orders TOC for files', function (t, callback) {
        var rm = new RoadMarks();
        rm.parse(
            '<!-- RM(tree:/) --><!-- /RM -->',
            README_PATH,
            function (tag, filePath, cb) {
                rm.process(tag, filePath, PROJECT_PATH, cb);
            },
            function (tag, filePath, cb) {
                rm.defaultFormatter(tag, filePath, PROJECT_PATH, cb);
            },
            function (error, blockData) {
                should.not.exists(error);
                should.exists(blockData);
                blockData.should.eql(fs.readFileSync(__dirname + '/mockups/orderedfiles.emde', 'utf8'));
                callback();
            }
        );
    });
});
describe('Regressions', function () {

    var os = require('os'),
        childProcess = require('child_process'),
        BIN = path.resolve(__dirname + '/../bin/roadmarks');

    function tempProject(t, layout) {
        var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'roadmarks-'));
        t.after(function () {
            fs.rmSync(dir, {recursive: true, force: true});
        });
        Object.keys(layout).forEach(function (file) {
            fs.mkdirSync(path.dirname(path.join(dir, file)), {recursive: true});
            fs.writeFileSync(path.join(dir, file), layout[file], 'utf8');
        });
        return dir;
    }

    it('Closes an RM-IGNORE block that shares a token with text', function () {
        var rm = new RoadMarks(),
            content = [
                '# Title',
                '',
                '<!-- RM-IGNORE -->',
                '##Not a heading',
                '## Hidden',
                '<!-- /RM-IGNORE -->',
                '',
                '## Shown',
                '',
                'Write `<!-- RM-IGNORE -->` to hide a part.',
                '',
                '> ## Quoted',
                ''
            ].join('\n');
        rm.harvest(lexer(content), 'x.md').should.eql({
            title: 'Title',
            items: [
                {title: 'Shown', level: 2},
                {title: 'Quoted', level: 2}
            ]
        });
    });

    it('Lists a directory that holds only a README (#7)', function (t, done) {
        var dir = tempProject(t, {
                'README.md': '# Top',
                'a.md': '# A',
                'sub/README.md': '# Sub'
            }),
            rm = new RoadMarks();
        rm.getFiles(dir + '/', dir, function (error, tree) {
            should.not.exist(error);
            tree.should.eql({'a.md': true, sub: {}});
            done();
        });
    });

    it('Skips files matched by .gitignore', function (t, done) {
        var dir = tempProject(t, {
                '.gitignore': 'build/\n',
                'a.md': '# A',
                'build/b.md': '# B',
                'docs/build/c.md': '# C',
                'docs/d.md': '# D'
            }),
            rm = new RoadMarks();
        rm.findDocFiles(dir, dir, false, function (error, list) {
            should.not.exist(error);
            list.should.eql(['a.md', 'docs/d.md']);
            done();
        });
    });

    it('Runs from the command line', function (t) {
        var dir = tempProject(t, {
                'README.md': '# Project\n\n<!-- RM(tree:*) -->\n<!-- /RM -->\n\n## Usage\n',
                'doc/guide.md': '# Guide\n'
            }),
            output;

        output = childProcess.execFileSync(process.execPath, [BIN, '--help'], {encoding: 'utf8'});
        output.should.match(/Usage: roadmarks/);

        childProcess.execFileSync(process.execPath, [BIN, '-d', dir], {encoding: 'utf8'});
        fs.readFileSync(dir + '/README.md', 'utf8').should.eql([
            '# Project',
            '',
            '<!-- RM(tree:*) -->',
            '',
            '* [Usage](#usage)',
            '****',
            '',
            '* [doc](./doc)',
            '  * [Guide](./doc/guide.md)',
            '',
            '',
            '',
            '<!-- /RM -->',
            '',
            '## Usage',
            ''
        ].join(require('os').EOL));
    });
});
