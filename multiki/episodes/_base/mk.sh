#!/bin/bash
# usage: mk.sh name
set -e
cd /home/user/Inst-30-Fotos/multiki/episodes
mkdir -p $1 && cp -r _base/video $1/ && mkdir -p $1/out
ls $1/video
